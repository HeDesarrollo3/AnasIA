"""
Servicio de predicción de imágenes con votación híbrida
"""

import os
import io
import tempfile
import numpy as np
import cv2
from PIL import Image
from ultralytics import YOLO
from typing import Tuple, Optional, Dict, Any
from collections import Counter
from app.core.config import get_settings

class PredictionService:
    """
    Servicio para realizar predicciones de imágenes usando YOLOv8
    """
    
    def __init__(self):
        self.settings = get_settings()
        self.model = None
        self._load_model()
    
    def _load_model(self) -> None:
        """
        Cargar el modelo YOLOv8 entrenado
        """
        try:
            model_path = os.path.join(os.path.dirname(__file__), '..', '..', self.settings.model_path)
            model_path = os.path.normpath(model_path)
            
            if not os.path.exists(model_path):
                raise FileNotFoundError(f"Modelo no encontrado en: {model_path}")
            
            self.model = YOLO(model_path)
            print(f"Modelo cargado exitosamente desde: {model_path}")
            
        except Exception as e:
            print(f"Error cargando el modelo: {e}")
            raise e
    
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
                
            # Intentar abrir la imagen con PIL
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
        # Extraer canal verde (índice 1 en BGR o RGB)
        canal_verde = imagen[:, :, 1]
        
        # Aplicar CLAHE (Contrast Limited Adaptive Histogram Equalization)
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        imagen_clahe = clahe.apply(canal_verde)
        
        # Aplicar filtro gaussiano para reducir ruido
        imagen_filtrada = cv2.GaussianBlur(imagen_clahe, (3, 3), 0)
        
        return imagen_filtrada
    
    def _create_patches(self, image: np.ndarray, patch_size: int = 640, overlap: float = 0.4) -> list:
        """
        Crear parches de una imagen con overlap
        
        Args:
            image: Imagen preprocesada con CLAHE + Filtro Gaussiano (en escala de grises)
            patch_size: Tamaño de los parches (default 640)
            overlap: Solapamiento entre parches (default 0.4 = 40%)
            
        Returns:
            Lista de parches
        """
        # La imagen ya viene procesada en escala de grises desde _aplicar_clahe_filtro
        if len(image.shape) == 3:
            # Si la imagen tiene múltiples canales, convertir a escala de grises
            if image.shape[2] == 3:
                image = cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)
            elif image.shape[2] == 1:
                image = image[:, :, 0]
        
        height, width = image.shape
        patches = []
        
        # Calcular el paso considerando el overlap
        step = int(patch_size * (1 - overlap))
        
        # Extraer parches
        for y in range(0, height - patch_size + 1, step):
            for x in range(0, width - patch_size + 1, step):
                patch = image[y:y+patch_size, x:x+patch_size]
                if patch.shape == (patch_size, patch_size):
                    patches.append(patch)
        
        # Si no se pudieron extraer parches (imagen muy pequeña), redimensionar
        if len(patches) == 0:
            image_resized = cv2.resize(image, (patch_size, patch_size))
            patches.append(image_resized)
        
        return patches

    def _predict_patch(self, patch: np.ndarray) -> Tuple[str, float, np.ndarray]:
        """
        Predecir la clase de un parche individual
        
        Args:
            patch: Parche como array numpy
            
        Returns:
            Tupla con (clase_predicha, confianza, probabilidades)
        """
        # Crear archivo temporal para el parche
        with tempfile.NamedTemporaryFile(delete=False, suffix='.png') as temp_file:
            temp_path = temp_file.name
            cv2.imwrite(temp_path, patch)
        
        try:
            # Realizar predicción
            results = self.model(temp_path, verbose=False)
            probs = results[0].probs
            
            if probs is not None:
                predicted_idx = probs.top1
                confidence_value = float(probs.top1conf.item())
                probabilities = probs.data.cpu().numpy()
                predicted_class = self.settings.class_names[predicted_idx]
                
                return predicted_class, confidence_value, probabilities
            else:
                raise ValueError("No se pudieron obtener probabilidades del parche")
                
        finally:
            # Limpiar archivo temporal
            if os.path.exists(temp_path):
                os.unlink(temp_path)

    def _hybrid_voting(self, patch_predictions: list, patch_confidences: list, 
                      all_probabilities: list) -> Tuple[str, float, np.ndarray]:
        """
        Realizar votación híbrida sobre las predicciones de los parches
        
        Args:
            patch_predictions: Lista de clases predichas para cada parche
            patch_confidences: Lista de confianzas para cada parche
            all_probabilities: Lista de arrays de probabilidades para cada parche
            
        Returns:
            Tupla con (clase_final, confianza_final, probabilidades_finales)
        """
        # Convertir a arrays numpy
        all_probabilities = np.array(all_probabilities)
        patch_confidences = np.array(patch_confidences)
        
        # 1. Votación por mayoría (peso del 60%)
        vote_counts = Counter(patch_predictions)
        majority_class = vote_counts.most_common(1)[0][0]
        majority_weight = 0.6
        
        # 2. Promedio ponderado por confianza (peso del 40%)
        confidence_weights = patch_confidences / np.sum(patch_confidences)
        weighted_probabilities = np.average(all_probabilities, weights=confidence_weights, axis=0)
        confidence_weight = 0.4
        
        # 3. Combinar ambos métodos
        final_probabilities = np.zeros(len(self.settings.class_names))
        
        # Contribución de votación por mayoría
        majority_idx = self.settings.class_names.index(majority_class)
        majority_strength = vote_counts[majority_class] / len(patch_predictions)
        final_probabilities[majority_idx] += majority_weight * majority_strength
        
        # Contribución de promedio ponderado
        final_probabilities += confidence_weight * weighted_probabilities
        
        # Normalizar para que sume 1
        final_probabilities = final_probabilities / np.sum(final_probabilities)
        
        # Clase final y confianza
        final_class_idx = np.argmax(final_probabilities)
        final_class = self.settings.class_names[final_class_idx]
        final_confidence = final_probabilities[final_class_idx]
        
        return final_class, final_confidence, final_probabilities

    async def predict_image(self, image_data: bytes, filename: str) -> Dict[str, Any]:
        """
        Realizar predicción sobre una imagen usando votación híbrida
        
        Args:
            image_data: Datos binarios de la imagen
            filename: Nombre del archivo de imagen
            
        Returns:
            Dict con los resultados de la predicción
        """
        if not self.validate_image(image_data):
            raise ValueError("Imagen inválida o muy grande")
        
        try:
            # Cargar imagen desde bytes
            image_pil = Image.open(io.BytesIO(image_data))
            image_array = np.array(image_pil)
            
            # Aplicar CLAHE + Filtro Gaussiano para mejorar contraste
            # Esto se hace antes de crear los parches
            if len(image_array.shape) == 3:
                # Si la imagen tiene múltiples canales, aplicar mejora de contraste
                print("Aplicando CLAHE + Filtro Gaussiano para mejorar contraste...")
                image_procesada = self._aplicar_clahe_filtro(image_array)
            else:
                # Si ya está en escala de grises, usar directamente
                image_procesada = image_array
            
            # Crear parches de la imagen procesada
            patches = self._create_patches(image_procesada, patch_size=640, overlap=0.4)
            
            # Listas para almacenar predicciones de parches
            patch_predictions = []
            patch_confidences = []
            all_probabilities = []
            
            # Predecir cada parche
            for patch in patches:
                try:
                    pred_class, confidence, probabilities = self._predict_patch(patch)
                    patch_predictions.append(pred_class)
                    patch_confidences.append(confidence)
                    all_probabilities.append(probabilities)
                except Exception as e:
                    print(f"Error prediciendo parche: {e}")
                    continue
            
            if not patch_predictions:
                raise ValueError("No se pudieron obtener predicciones válidas de los parches")
            
            # Realizar votación híbrida
            final_class, final_confidence, final_probabilities = self._hybrid_voting(
                patch_predictions, patch_confidences, all_probabilities
            )
            
            # Crear diccionario con probabilidades por clase
            class_probabilities = {
                class_name: float(prob) 
                for class_name, prob in zip(self.settings.class_names, final_probabilities)
            }
            
            # Calcular estadísticas de parches
            patch_stats = {}
            vote_counts = Counter(patch_predictions)
            total_patches = len(patch_predictions)
            
            for class_name in self.settings.class_names:
                count = vote_counts.get(class_name, 0)
                percentage = (count / total_patches) * 100
                avg_conf = np.mean([conf for i, conf in enumerate(patch_confidences) 
                                 if patch_predictions[i] == class_name]) * 100 if count > 0 else 0
                patch_stats[class_name] = {
                    'count': count,
                    'percentage': round(percentage, 1),
                    'avg_confidence': round(avg_conf, 1)
                }
            
            return {
                "filename": filename,
                "prediction": final_class,
                "confidence": float(final_confidence),
                "confidence_percentage": round(final_confidence * 100, 2),
                "class_probabilities": class_probabilities,
                "patch_statistics": {
                    "total_patches": total_patches,
                    "average_confidence": round(np.mean(patch_confidences) * 100, 1),
                    "min_confidence": round(np.min(patch_confidences) * 100, 1),
                    "max_confidence": round(np.max(patch_confidences) * 100, 1),
                    "by_class": patch_stats
                },
                "voting_method": "hybrid_voting",
                "status": "success"
            }
                
        except Exception as e:
            return {
                "filename": filename,
                "error": str(e),
                "status": "error"
            }

# Instancia singleton del servicio
prediction_service = PredictionService()
