"""
Servicio de predicción de imágenes con clasificación jerárquica ICAP
"""

import os
import io
import tempfile
import numpy as np
import cv2
from PIL import Image
from ultralytics import YOLO
from typing import Tuple, Optional, Dict, Any, List
from collections import Counter
from app.core.config import get_settings
from app.core.class_mapping import (
    ClassificationLevel,
    HierarchyNavigator,
    ACMapping,
    ModelConfig
)


class PredictionService:
    """
    Servicio para realizar predicciones jerárquicas de imágenes usando YOLOv8
    Implementa clasificación ICAP en 3 niveles: General → Competente → Experto
    """
    
    def __init__(self):
        self.settings = get_settings()
        self.models = {}
        self._load_all_models()
    
    def _load_all_models(self) -> None:
        """
        Cargar todos los modelos YOLOv8 entrenados para clasificación jerárquica
        """
        print("\nCARGANDO MODELOS DE CLASIFICACIÓN JERÁRQUICA")

        base_path = os.path.join(os.path.dirname(__file__), '..', '..')

        for model_key, model_info in ModelConfig.MODELS.items():
            try:
                model_path = os.path.join(base_path, model_info['path'])
                model_path = os.path.normpath(model_path)

                if not os.path.exists(model_path):
                    print(f"WARNING: Modelo '{model_key}' no encontrado en: {model_path}")
                    continue

                self.models[model_key] = YOLO(model_path)
                print(f"OK: Modelo '{model_key}' cargado exitosamente")
                print(f"  Nivel: {model_info['level']}")
                print(f"  Clases: {len(model_info['classes'])}")

            except Exception as e:
                print(f"ERROR: Error cargando modelo '{model_key}': {e}")

        print(f"TOTAL MODELOS CARGADOS: {len(self.models)}/6\n")
        
        if 'general' not in self.models:
            raise RuntimeError("El modelo general es obligatorio y no pudo cargarse")
    
    def validate_image(self, image_data: bytes) -> bool:
        """
        Validar que los datos corresponden a una imagen válida
        
        Args:
            image_data: Datos binarios de la imagen
            
        Returns:
            bool: True si la imagen es válida
        """
        try:
            if len(image_data) > self.settings.max_file_size:
                return False
                
            Image.open(io.BytesIO(image_data))
            return True
            
        except Exception:
            return False
    
    def _aplicar_clahe_filtro(self, imagen: np.ndarray) -> np.ndarray:
        """
        Aplica CLAHE + Filtro Gaussiano al canal verde de la imagen.
        
        Args:
            imagen (np.ndarray): Imagen en formato BGR o RGB
            
        Returns:
            np.ndarray: Imagen preprocesada (canal verde con CLAHE + filtro)
        """
        canal_verde = imagen[:, :, 1]
        
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        imagen_clahe = clahe.apply(canal_verde)
        
        imagen_filtrada = cv2.GaussianBlur(imagen_clahe, (3, 3), 0)
        
        return imagen_filtrada
    
    def _create_patches(self, image: np.ndarray, patch_size: int = 640, overlap: float = 0.4) -> List[np.ndarray]:
        """
        Crear parches de una imagen con overlap. Los parches se crean una sola vez
        y se reutilizan en todos los niveles de clasificación.

        Args:
            image: Imagen preprocesada con CLAHE + Filtro Gaussiano (en escala de grises)
            patch_size: Tamaño de los parches (default 640)
            overlap: Solapamiento entre parches (default 0.4 = 40%)

        Returns:
            Lista de parches como arrays numpy
        """
        if len(image.shape) == 3:
            if image.shape[2] == 3:
                image = cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)
            elif image.shape[2] == 1:
                image = image[:, :, 0]
        
        height, width = image.shape
        patches = []
        
        step = int(patch_size * (1 - overlap))
        
        for y in range(0, height - patch_size + 1, step):
            for x in range(0, width - patch_size + 1, step):
                patch = image[y:y+patch_size, x:x+patch_size]
                if patch.shape == (patch_size, patch_size):
                    patches.append(patch)
        
        if len(patches) == 0:
            image_resized = cv2.resize(image, (patch_size, patch_size))
            patches.append(image_resized)
        
        return patches

    def _predict_patch(self, patch: np.ndarray, model_key: str) -> Tuple[str, float, np.ndarray]:
        """
        Predecir la clase de un parche individual usando un modelo específico
        
        Args:
            patch: Parche como array numpy
            model_key: Clave del modelo a utilizar
            
        Returns:
            Tupla con (clase_predicha, confianza, probabilidades)
        """
        if model_key not in self.models:
            raise ValueError(f"Modelo '{model_key}' no está cargado")
        
        with tempfile.NamedTemporaryFile(delete=False, suffix='.png') as temp_file:
            temp_path = temp_file.name
            cv2.imwrite(temp_path, patch)
        
        try:
            results = self.models[model_key](temp_path, verbose=False)
            probs = results[0].probs
            
            if probs is not None:
                predicted_idx = probs.top1
                confidence_value = float(probs.top1conf.item())
                probabilities = probs.data.cpu().numpy()
                
                model_classes = ModelConfig.get_model_classes(model_key)
                predicted_class = model_classes[predicted_idx]
                
                return predicted_class, confidence_value, probabilities
            else:
                raise ValueError("No se pudieron obtener probabilidades del parche")
                
        finally:
            if os.path.exists(temp_path):
                os.unlink(temp_path)

    def _hybrid_voting(self, patch_predictions: List[str], patch_confidences: List[float],
                      all_probabilities: List[np.ndarray], model_key: str) -> Tuple[str, float, np.ndarray]:
        """
        Realizar votación híbrida sobre las predicciones de los parches

        Implementa votación adaptativa sofisticada con múltiples estrategias:
        - Detección de clases raras por máxima probabilidad individual
        - Análisis estadístico de probabilidades
        - Votación híbrida tradicional para clases comunes

        Args:
            patch_predictions: Lista de clases predichas para cada parche
            patch_confidences: Lista de confianzas para cada parche
            all_probabilities: Lista de arrays de probabilidades para cada parche
            model_key: Clave del modelo utilizado

        Returns:
            Tupla con (clase_final, confianza_final, probabilidades_finales)
        """
        all_probabilities = np.array(all_probabilities)
        patch_confidences = np.array(patch_confidences)
        model_classes = ModelConfig.get_model_classes(model_key)

        # Detección sofisticada de clases raras: MITOTICO
        if model_key == 'general' and 'MITOTICO' in model_classes:
            mitotic_idx = model_classes.index('MITOTICO')

            # Analizar TODAS las probabilidades de MITOTICO
            mitotic_probabilities = all_probabilities[:, mitotic_idx]

            # Obtener la probabilidad máxima de MITOTICO entre todos los patches
            max_mitotic_prob = np.max(mitotic_probabilities)
            mean_mitotic_prob = np.mean(mitotic_probabilities)
            patches_with_mitotic_evidence = np.sum(mitotic_probabilities > 0.50)

            print(f"\n  ANÁLISIS DE PROBABILIDADES MITOTICO:")
            print(f"     Probabilidad máxima: {max_mitotic_prob*100:.2f}%")
            print(f"     Probabilidad promedio: {mean_mitotic_prob*100:.2f}%")
            print(f"     Patches con evidencia (>50%): {patches_with_mitotic_evidence}/{len(mitotic_probabilities)}")

            # Estrategia 1: Si la máxima probabilidad de MITOTICO es muy alta (>=70%), considerar MITOTICO
            # Esto captura casos donde MITOTICO tiene alta probabilidad pero no es la clase ganadora
            if max_mitotic_prob >= 0.70:
                best_mitotic_idx = np.argmax(mitotic_probabilities)
                best_mitotic_confidence = mitotic_probabilities[best_mitotic_idx]

                # Verificar si este patch predice MITOTICO como clase
                if patch_predictions[best_mitotic_idx] == 'MITOTICO':
                    final_probabilities = all_probabilities[best_mitotic_idx].copy()

                    print(f"\n  DETECCIÓN DE CLASE RARA: MITOTICO (Estrategia: Max Probabilidad)")
                    print(f"     Patch {best_mitotic_idx+1} con {best_mitotic_confidence*100:.2f}% probabilidad en MITOTICO")
                    print(f"     Usando votación por MÁXIMA PROBABILIDAD")

                    return 'MITOTICO', float(best_mitotic_confidence), final_probabilities

            # Estrategia 2: Si hay múltiples patches con evidencia moderada (>30%) de MITOTICO
            patches_with_moderate_evidence = np.sum(mitotic_probabilities > 0.30)
            if patches_with_moderate_evidence >= 2:
                moderate_indices = np.where(mitotic_probabilities > 0.30)[0]
                avg_moderate_confidence = np.mean(mitotic_probabilities[moderate_indices])

                # Si el promedio de estos patches es alto (>=50%), considerar MITOTICO
                if avg_moderate_confidence >= 0.50:
                    best_idx = moderate_indices[np.argmax(mitotic_probabilities[moderate_indices])]
                    final_probabilities = all_probabilities[best_idx].copy()

                    print(f"\n  DETECCIÓN DE CLASE RARA: MITOTICO (Estrategia: Evidencia Múltiple)")
                    print(f"     {patches_with_moderate_evidence} patches con evidencia moderada (>30%)")
                    print(f"     Probabilidad promedio: {avg_moderate_confidence*100:.2f}%")
                    print(f"     Usando votación por EVIDENCIA ACUMULADA")

                    return 'MITOTICO', float(avg_moderate_confidence), final_probabilities

        # Votación híbrida tradicional para clases normales (no raras)

        # Paso 1: Votación por mayoría (peso del 60%)
        vote_counts = Counter(patch_predictions)
        majority_class = vote_counts.most_common(1)[0][0]
        majority_weight = 0.6

        # Paso 2: Promedio ponderado por confianza (peso del 40%)
        confidence_weights = patch_confidences / np.sum(patch_confidences)
        weighted_probabilities = np.average(all_probabilities, weights=confidence_weights, axis=0)
        confidence_weight = 0.4

        # Paso 3: Combinar ambos métodos
        final_probabilities = np.zeros(len(model_classes))

        majority_idx = model_classes.index(majority_class)
        majority_strength = vote_counts[majority_class] / len(patch_predictions)
        final_probabilities[majority_idx] += majority_weight * majority_strength

        final_probabilities += confidence_weight * weighted_probabilities

        # Normalizar
        final_probabilities = final_probabilities / np.sum(final_probabilities)

        # Clase final y confianza
        final_class_idx = np.argmax(final_probabilities)
        final_class = model_classes[final_class_idx]
        final_confidence = float(final_probabilities[final_class_idx])

        return final_class, final_confidence, final_probabilities

    def _predict_level(self, patches: List[np.ndarray], model_key: str, level: ClassificationLevel) -> Dict[str, Any]:
        """
        Realizar predicción en un nivel específico usando los patches preprocesados

        Args:
            patches: Lista de patches preprocesados
            model_key: Clave del modelo a utilizar
            level: Nivel de clasificación

        Returns:
            Dict con resultados de la predicción en este nivel
        """
        patch_predictions = []
        patch_confidences = []
        all_probabilities = []

        # Predecir cada parche
        for i, patch in enumerate(patches):
            try:
                pred_class, confidence, probabilities = self._predict_patch(patch, model_key)
                patch_predictions.append(pred_class)
                patch_confidences.append(confidence)
                all_probabilities.append(probabilities)

                # Logging detallado para nivel GENERAL (diagnóstico)
                if model_key == 'general':
                    model_classes = ModelConfig.get_model_classes(model_key)
                    probs_str = " | ".join([f"{cls[:3]}:{prob*100:.1f}%" for cls, prob in zip(model_classes, probabilities)])
                    print(f"  Patch {i+1:2d}: {pred_class:15s} ({confidence*100:.1f}%) | {probs_str}")

            except Exception as e:
                print(f"  WARNING: Error prediciendo parche: {e}")
                continue

        if not patch_predictions:
            raise ValueError(f"No se pudieron obtener predicciones válidas en nivel {level}")
        
        # Votación híbrida
        final_class, final_confidence, final_probabilities = self._hybrid_voting(
            patch_predictions, patch_confidences, all_probabilities, model_key
        )
        
        # Estadísticas de parches
        vote_counts = Counter(patch_predictions)
        total_patches = len(patch_predictions)
        
        model_classes = ModelConfig.get_model_classes(model_key)
        class_probabilities = {
            class_name: float(prob) 
            for class_name, prob in zip(model_classes, final_probabilities)
        }
        
        patch_stats = {}
        for class_name in model_classes:
            count = vote_counts.get(class_name, 0)
            percentage = (count / total_patches) * 100
            avg_conf = np.mean([conf for i, conf in enumerate(patch_confidences)
                             if patch_predictions[i] == class_name]) * 100 if count > 0 else 0
            patch_stats[class_name] = {
                'count': int(count),
                'percentage': float(round(percentage, 1)),
                'avg_confidence': float(round(avg_conf, 1))
            }
        
        return {
            'prediction': final_class,
            'confidence': float(final_confidence),
            'confidence_percentage': float(round(final_confidence * 100, 2)),
            'class_probabilities': class_probabilities,
            'patch_statistics': {
                'total_patches': int(total_patches),
                'average_confidence': float(round(np.mean(patch_confidences) * 100, 1)),
                'min_confidence': float(round(np.min(patch_confidences) * 100, 1)),
                'max_confidence': float(round(np.max(patch_confidences) * 100, 1)),
                'by_class': patch_stats
            }
        }

    def _hierarchical_classification(self, patches: List[np.ndarray]) -> Dict[str, Any]:
        """
        Realizar clasificación jerárquica completa: General → Competente → Experto

        Args:
            patches: Lista de patches preprocesados (se reutilizan para todos los niveles)

        Returns:
            Dict con resultados de la clasificación jerárquica
        """
        hierarchy_path = []
        current_level = ClassificationLevel.GENERAL
        general_class = None
        competent_class = None
        final_note = None

        print("\nINICIANDO CLASIFICACIÓN JERÁRQUICA")

        # Nivel General
        print(f"\nNIVEL {current_level.upper()} (Threshold: {HierarchyNavigator.get_threshold(current_level)})")
        
        try:
            general_result = self._predict_level(patches, 'general', current_level)
            general_class = general_result['prediction']
            general_confidence = general_result['confidence']
            
            hierarchy_path.append({
                'level': current_level,
                'prediction': general_class,
                'confidence': general_confidence,
                'confidence_percentage': general_result['confidence_percentage'],
                'passed_threshold': True
            })

            print(f"Predicción: {general_class}")
            print(f"Confianza: {general_result['confidence_percentage']}%")
            print(f"Threshold: {HierarchyNavigator.get_threshold(current_level) * 100}%")

            # Verificar si continuar al siguiente nivel
            next_level_info = HierarchyNavigator.get_next_level(general_class)

            if not next_level_info:
                print(f"\nClasificación finalizada en nivel GENERAL")
                if general_class == 'NEGATIVO':
                    print(f"   Razón: La clase '{general_class}' no tiene niveles inferiores")
                else:
                    general_info = ACMapping.GENERAL.get(general_class, {})
                    if not general_info.get('has_competent') and not general_info.get('has_expert'):
                        print(f"   Razón: La clase '{general_class}' no tiene niveles inferiores")
                
                final_prediction = HierarchyNavigator.format_final_prediction(current_level, general_class)
                return {
                    'final_prediction': final_prediction,
                    'classification_level': current_level,
                    'hierarchy_path': hierarchy_path,
                    'final_result': general_result,
                    'note': final_note
                }
            
        except Exception as e:
            print(f"ERROR: Error en nivel GENERAL: {e}")
            raise e

        # Nivel Competente o Experto (Mitotic)
        next_level, next_model = next_level_info
        current_level = next_level

        print(f"\nNIVEL {current_level.upper()} (Threshold: {HierarchyNavigator.get_threshold(current_level)})")

        if next_model not in self.models:
            print(f"WARNING: Modelo '{next_model}' no disponible")
            final_note = f"No hay modelo {current_level} disponible para esta clase"
            final_prediction = HierarchyNavigator.format_final_prediction(ClassificationLevel.GENERAL, general_class)
            
            hierarchy_path.append({
                'level': current_level,
                'prediction': None,
                'confidence': None,
                'note': final_note,
                'model_not_available': True
            })
            
            return {
                'final_prediction': final_prediction,
                'classification_level': ClassificationLevel.GENERAL,
                'hierarchy_path': hierarchy_path,
                'final_result': general_result,
                'note': final_note
            }
        
        try:
            competent_expert_result = self._predict_level(patches, next_model, current_level)
            predicted_class = competent_expert_result['prediction']
            confidence = competent_expert_result['confidence']
            threshold = HierarchyNavigator.get_threshold(current_level)

            print(f"Predicción: {predicted_class}")
            print(f"Confianza: {competent_expert_result['confidence_percentage']}%")
            print(f"Threshold: {threshold * 100}%")

            # Verificar threshold
            if confidence < threshold:
                print(f"\nWARNING: Confianza baja en nivel {current_level.upper()}")
                print(f"   {competent_expert_result['confidence_percentage']}% < {threshold * 100}%")
                print(f"Retornando clasificación de nivel GENERAL")
                
                final_note = f"Confianza baja en nivel {current_level} ({competent_expert_result['confidence_percentage']}% < {threshold * 100}%), clasificado en nivel general"
                final_prediction = HierarchyNavigator.format_final_prediction(ClassificationLevel.GENERAL, general_class)
                
                hierarchy_path.append({
                    'level': current_level,
                    'prediction': predicted_class,
                    'confidence': confidence,
                    'confidence_percentage': competent_expert_result['confidence_percentage'],
                    'passed_threshold': False,
                    'threshold': threshold
                })
                
                return {
                    'final_prediction': final_prediction,
                    'classification_level': ClassificationLevel.GENERAL,
                    'hierarchy_path': hierarchy_path,
                    'final_result': general_result,
                    'note': final_note
                }
            
            # Confianza suficiente
            hierarchy_path.append({
                'level': current_level,
                'prediction': predicted_class,
                'confidence': confidence,
                'confidence_percentage': competent_expert_result['confidence_percentage'],
                'passed_threshold': True
            })
            
            if current_level == ClassificationLevel.EXPERTO:
                # Ya estamos en nivel experto (caso Mitotic)
                print(f"\nClasificación finalizada en nivel EXPERTO")

                final_prediction = HierarchyNavigator.format_final_prediction(current_level, predicted_class)
                return {
                    'final_prediction': final_prediction,
                    'classification_level': current_level,
                    'hierarchy_path': hierarchy_path,
                    'final_result': competent_expert_result,
                    'note': final_note
                }
            
            # Estamos en nivel competente
            competent_class = predicted_class
            
            # Verificar caso especial AC-18
            class_info = HierarchyNavigator.get_class_info(current_level, competent_class)
            if class_info and class_info.get('is_expert_level'):
                print(f"\nClasificación finalizada en nivel COMPETENTE")
                print(f"   Nota: {class_info.get('note')}")

                final_note = class_info.get('note')
                final_prediction = HierarchyNavigator.format_final_prediction(current_level, competent_class)
                
                return {
                    'final_prediction': final_prediction,
                    'classification_level': ClassificationLevel.EXPERTO,  # AC-18 es nivel experto
                    'hierarchy_path': hierarchy_path,
                    'final_result': competent_expert_result,
                    'note': final_note
                }
            
        except Exception as e:
            print(f"ERROR: Error en nivel {current_level.upper()}: {e}")
            final_note = f"Error en nivel {current_level}: {str(e)}"
            final_prediction = HierarchyNavigator.format_final_prediction(ClassificationLevel.GENERAL, general_class)

            return {
                'final_prediction': final_prediction,
                'classification_level': ClassificationLevel.GENERAL,
                'hierarchy_path': hierarchy_path,
                'final_result': general_result,
                'note': final_note
            }

        # Nivel Experto (desde Competente)
        expert_level_info = HierarchyNavigator.get_next_level(general_class, competent_class)

        if not expert_level_info:
            print(f"\nClasificación finalizada en nivel COMPETENTE")
            
            class_info = HierarchyNavigator.get_class_info(ClassificationLevel.COMPETENTE, competent_class)
            if class_info and 'note' in class_info:
                print(f"   Nota: {class_info.get('note')}")
                final_note = class_info.get('note')
            
            final_prediction = HierarchyNavigator.format_final_prediction(ClassificationLevel.COMPETENTE, competent_class)
            
            return {
                'final_prediction': final_prediction,
                'classification_level': ClassificationLevel.COMPETENTE,
                'hierarchy_path': hierarchy_path,
                'final_result': competent_expert_result,
                'note': final_note
            }
        
        expert_level, expert_model = expert_level_info
        current_level = expert_level

        print(f"\nNIVEL {current_level.upper()} (Threshold: {HierarchyNavigator.get_threshold(current_level)})")

        if expert_model not in self.models:
            print(f"WARNING: Modelo '{expert_model}' no disponible")
            final_note = f"No hay modelo experto disponible para esta clase"
            final_prediction = HierarchyNavigator.format_final_prediction(ClassificationLevel.COMPETENTE, competent_class)
            
            hierarchy_path.append({
                'level': current_level,
                'prediction': None,
                'confidence': None,
                'note': final_note,
                'model_not_available': True
            })
            
            return {
                'final_prediction': final_prediction,
                'classification_level': ClassificationLevel.COMPETENTE,
                'hierarchy_path': hierarchy_path,
                'final_result': competent_expert_result,
                'note': final_note
            }
        
        try:
            expert_result = self._predict_level(patches, expert_model, current_level)
            expert_class = expert_result['prediction']
            expert_confidence = expert_result['confidence']
            threshold = HierarchyNavigator.get_threshold(current_level)

            print(f"Predicción: {expert_class}")
            print(f"Confianza: {expert_result['confidence_percentage']}%")
            print(f"Threshold: {threshold * 100}%")

            # Verificar threshold
            if expert_confidence < threshold:
                print(f"\nWARNING: Confianza baja en nivel EXPERTO")
                print(f"   {expert_result['confidence_percentage']}% < {threshold * 100}%")
                print(f"Retornando clasificación de nivel COMPETENTE")
                
                final_note = f"Confianza baja en nivel experto ({expert_result['confidence_percentage']}% < {threshold * 100}%), clasificado en nivel competente"
                final_prediction = HierarchyNavigator.format_final_prediction(ClassificationLevel.COMPETENTE, competent_class)
                
                hierarchy_path.append({
                    'level': current_level,
                    'prediction': expert_class,
                    'confidence': expert_confidence,
                    'confidence_percentage': expert_result['confidence_percentage'],
                    'passed_threshold': False,
                    'threshold': threshold
                })
                
                return {
                    'final_prediction': final_prediction,
                    'classification_level': ClassificationLevel.COMPETENTE,
                    'hierarchy_path': hierarchy_path,
                    'final_result': competent_expert_result,
                    'note': final_note
                }
            
            # Confianza suficiente en nivel experto
            hierarchy_path.append({
                'level': current_level,
                'prediction': expert_class,
                'confidence': expert_confidence,
                'confidence_percentage': expert_result['confidence_percentage'],
                'passed_threshold': True
            })

            print(f"\nClasificación finalizada en nivel EXPERTO")

            final_prediction = HierarchyNavigator.format_final_prediction(current_level, expert_class)
            
            return {
                'final_prediction': final_prediction,
                'classification_level': current_level,
                'hierarchy_path': hierarchy_path,
                'final_result': expert_result,
                'note': final_note
            }
            
        except Exception as e:
            print(f"ERROR: Error en nivel EXPERTO: {e}")
            final_note = f"Error en nivel experto: {str(e)}, clasificado en nivel competente"
            final_prediction = HierarchyNavigator.format_final_prediction(ClassificationLevel.COMPETENTE, competent_class)
            
            return {
                'final_prediction': final_prediction,
                'classification_level': ClassificationLevel.COMPETENTE,
                'hierarchy_path': hierarchy_path,
                'final_result': competent_expert_result,
                'note': final_note
            }

    async def predict_image(self, image_data: bytes, filename: str) -> Dict[str, Any]:
        """
        Realizar predicción jerárquica sobre una imagen
        
        Args:
            image_data: Datos binarios de la imagen
            filename: Nombre del archivo de imagen
            
        Returns:
            Dict con los resultados de la predicción jerárquica
        """
        if not self.validate_image(image_data):
            raise ValueError("Imagen inválida o muy grande")
        
        try:
            # Preprocesamiento: se hace una sola vez
            print(f"\nPROCESANDO IMAGEN: {filename}")
            print("\nFASE 1: PREPROCESAMIENTO")

            # Cargar imagen
            image_pil = Image.open(io.BytesIO(image_data))
            image_array = np.array(image_pil)
            print(f"Imagen cargada: {image_array.shape}")

            # Aplicar CLAHE + Filtro Gaussiano
            if len(image_array.shape) == 3:
                print("Aplicando CLAHE + Filtro Gaussiano en canal verde...")
                image_procesada = self._aplicar_clahe_filtro(image_array)
            else:
                image_procesada = image_array
            print(f"Preprocesamiento completado: {image_procesada.shape}")

            # Crear parches: se crean una sola vez y se reutilizan para todos los niveles
            print("Creando patches 640x640 con 40% overlap...")
            patches = self._create_patches(image_procesada, patch_size=640, overlap=0.4)
            print(f"Total patches creados: {len(patches)}")
            
            # Clasificación jerárquica
            if self.settings.enable_hierarchical_classification:
                hierarchical_result = self._hierarchical_classification(patches)

                print("\nRESUMEN DE CLASIFICACIÓN JERÁRQUICA")
                print(f"Predicción Final: {hierarchical_result['final_prediction']}")
                print(f"Nivel Alcanzado: {hierarchical_result['classification_level']}")
                if hierarchical_result.get('note'):
                    print(f"Nota: {hierarchical_result['note']}")
                print("")
                
                final_result = hierarchical_result['final_result']
                
                return {
                    "filename": filename,
                    "prediction": hierarchical_result['final_prediction'],
                    "confidence": final_result['confidence'],
                    "confidence_percentage": final_result['confidence_percentage'],
                    "class_probabilities": final_result['class_probabilities'],
                    "patch_statistics": final_result['patch_statistics'],
                    "classification_level": hierarchical_result['classification_level'],
                    "note": hierarchical_result.get('note'),
                    "voting_method": "hybrid_voting",
                    "status": "success"
                }
            
            else:
                # Modo legacy: solo clasificación general
                print("\nWARNING: Modo legacy: Solo clasificación general (enable_hierarchical_classification=False)")
                general_result = self._predict_level(patches, 'general', ClassificationLevel.GENERAL)
                
                return {
                    "filename": filename,
                    "prediction": general_result['prediction'],
                    "confidence": general_result['confidence'],
                    "confidence_percentage": general_result['confidence_percentage'],
                    "class_probabilities": general_result['class_probabilities'],
                    "patch_statistics": general_result['patch_statistics'],
                    "voting_method": "hybrid_voting",
                    "status": "success"
                }
                
        except Exception as e:
            print(f"\nERROR DURANTE LA PREDICCIÓN: {str(e)}\n")
            return {
                "filename": filename,
                "error": str(e),
                "status": "error"
            }


# Instancia singleton del servicio
prediction_service = PredictionService()
