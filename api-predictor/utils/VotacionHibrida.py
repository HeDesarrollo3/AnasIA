import os
import cv2
import numpy as np
from ultralytics import YOLO
from collections import Counter
import matplotlib.pyplot as plt

def predict_single_image(image_path, model, class_names):
    """
    Predecir la clase de una imagen individual usando YOLOv8
    
    Args:
        image_path: Ruta a la imagen
        model: Modelo YOLOv8 entrenado
        class_names: Lista de nombres de clases
    
    Returns:
        predicted_class: Clase predicha
        confidence: Confianza de la predicción
        probabilities: Array de probabilidades para todas las clases
    """
    if not os.path.exists(image_path):
        print(f"Error: La imagen no existe en {image_path}")
        return None, None, None
    
    try:
        # Hacer la predicción con YOLOv8
        results = model(image_path, verbose=False)
        
        # Obtener probabilidades
        probs = results[0].probs
        
        if probs is not None:
            predicted_idx = probs.top1
            confidence_value = probs.top1conf.item()
            probabilities = probs.data.cpu().numpy()
            predicted_class = class_names[predicted_idx]
            
            return predicted_class, confidence_value, probabilities
            
        print("Error: No se pudieron obtener probabilidades")
        return None, None, None
        
    except Exception as e:
        print(f"Error al procesar la imagen: {e}")
        return None, None, None

def visualize_prediction(image_path, predicted_class, confidence, probabilities, class_names):
    """
    Visualizar imagen y resultados de la predicción
    """
    # Crear figura con más espacio vertical
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(15, 7))
    
    # Cargar y mostrar imagen original
    image = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    ax1.imshow(image, cmap='gray')
    ax1.set_title(f'Imagen Original\n{os.path.basename(image_path)}', fontsize=14, fontweight='bold')
    ax1.axis('off')
    
    # Crear gráfico de barras para probabilidades
    colors = ['skyblue', 'lightcoral', 'lightgreen', 'mediumpurple']
    bars = ax2.bar(class_names, probabilities, color=colors, alpha=0.8, edgecolor='black', linewidth=1)
    
    # Destacar la clase predicha
    max_idx = np.argmax(probabilities)
    bars[max_idx].set_edgecolor('red')
    bars[max_idx].set_linewidth(3)
    
    # Añadir valores en las barras
    for i, (bar, prob) in enumerate(zip(bars, probabilities)):
        height = bar.get_height()
        ax2.text(bar.get_x() + bar.get_width()/2., height + 0.01,
                f'{prob:.4f}', ha='center', va='bottom', fontsize=10, fontweight='bold')
    
    ax2.set_ylim(0, 1.1)
    ax2.set_ylabel('Probabilidad', fontsize=12, fontweight='bold')
    ax2.set_title(f'Probabilidades\nPredicción: {predicted_class} ({confidence*100:.2f}%)', 
                  fontsize=14, fontweight='bold')
    
    # Rotar etiquetas del eje x si es necesario
    ax2.tick_params(axis='x', rotation=45)
    
    plt.tight_layout()
    plt.show()
    
    # Mostrar resultados en texto
    print("\n" + "="*50)
    print("RESULTADOS DE LA PREDICCIÓN")
    print("="*50)
    print(f"Imagen: {os.path.basename(image_path)}")
    print(f"Predicción: {predicted_class}")
    print(f"Confianza: {confidence*100:.2f}%")
    print("\nProbabilidades por clase:")
    for i, class_name in enumerate(class_names):
        print(f"  {class_name}: {probabilities[i]:.4f} ({probabilities[i]*100:.2f}%)")
    print("="*50)

def visualize_patch_predictions(patch_predictions, patch_confidences, patch_probabilities, class_names):
    """
    Visualizar las predicciones individuales de cada parche en un solo gráfico organizado
    
    Args:
        patch_predictions: Lista de clases predichas para cada parche
        patch_confidences: Lista de confianzas para cada parche
        patch_probabilities: Lista de arrays de probabilidades para cada parche
        class_names: Nombres de las clases
    """
    n_patches = len(patch_predictions)
    if n_patches == 0:
        print("No hay parches para visualizar")
        return
    
    # Crear figura con tamaño apropiado
    fig, ax = plt.subplots(figsize=(max(12, n_patches * 0.8), 8))
    
    # Preparar datos para el gráfico
    patch_indices = range(1, n_patches + 1)
    confidences_percent = [conf * 100 for conf in patch_confidences]
    
    # Crear colores basados en las predicciones
    class_colors = {
        'CITOPLASMATICO': 'skyblue',
        'MITOTICO': 'lightcoral', 
        'NEGATIVO': 'lightgreen',
        'NUCLEAR': 'mediumpurple'
    }
    
    colors = [class_colors.get(pred, 'gray') for pred in patch_predictions]
    
    # Crear gráfico de barras
    bars = ax.bar(patch_indices, confidences_percent, color=colors, alpha=0.8, edgecolor='black', linewidth=1)
    
    # Añadir valores de confianza en cada barra
    for i, (bar, conf, pred) in enumerate(zip(bars, confidences_percent, patch_predictions)):
        height = bar.get_height()
        ax.text(bar.get_x() + bar.get_width()/2., height + 1,
                f'{conf:.1f}%\n{pred[:4]}', ha='center', va='bottom', 
                fontsize=8, fontweight='bold')
    
    # Configurar el gráfico
    ax.set_xlabel('Número de Parche', fontsize=12, fontweight='bold')
    ax.set_ylabel('Confianza de Predicción (%)', fontsize=12, fontweight='bold')
    ax.set_title(f'Predicciones Individuales por Parche\nTotal: {n_patches} parches procesados', 
                 fontsize=14, fontweight='bold')
    
    # Configurar eje X
    ax.set_xticks(patch_indices)
    ax.set_xticklabels([f'P{i}' for i in patch_indices], rotation=45 if n_patches > 15 else 0)
    
    # Configurar eje Y
    ax.set_ylim(0, 105)
    ax.grid(axis='y', alpha=0.3)
    
    # Crear leyenda
    legend_elements = [plt.Rectangle((0,0),1,1, facecolor=color, alpha=0.8, edgecolor='black') 
                      for color in class_colors.values()]
    ax.legend(legend_elements, class_colors.keys(), loc='upper left', bbox_to_anchor=(1, 1))
    
    # Ajustar layout
    plt.tight_layout()
    plt.show()
    
    # Mostrar estadísticas resumidas
    print("\n" + "="*60)
    print("ESTADÍSTICAS DE PREDICCIONES POR PARCHE")
    print("="*60)
    
    # Contar predicciones por clase
    class_counts = Counter(patch_predictions)
    for class_name in class_names:
        count = class_counts.get(class_name, 0)
        percentage = (count / n_patches) * 100
        avg_conf = np.mean([conf for i, conf in enumerate(patch_confidences) 
                           if patch_predictions[i] == class_name]) * 100 if count > 0 else 0
        print(f"{class_name:15}: {count:2d} parches ({percentage:5.1f}%) - Conf. promedio: {avg_conf:5.1f}%")
    
    print(f"\nConfianza promedio general: {np.mean(patch_confidences)*100:.1f}%")
    print(f"Confianza mínima: {np.min(patch_confidences)*100:.1f}%")
    print(f"Confianza máxima: {np.max(patch_confidences)*100:.1f}%")
    print("="*60)

def create_patches_safe(image_path, patch_size=640, overlap=0.4):
    """
    Crear parches en escala de grises de una imagen con overlap del 40%
    Versión mejorada con manejo robusto de errores
    """
    try:
        # Cargar imagen en escala de grises
        image = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
        if image is None:
            raise Exception(f"No se pudo cargar la imagen desde {image_path}")
        
        # Verificar dimensiones
        if len(image.shape) == 2:
            height, width = image.shape
        elif len(image.shape) == 3 and image.shape[2] == 1:
            height, width, _ = image.shape
            image = image[:, :, 0]  # Tomar solo el primer canal
        else:
            raise Exception(f"Formato de imagen inesperado: {image.shape}")
            
        print(f"Imagen cargada: {width}x{height}")
        
        patches = []
        patch_positions = []
        
        # Calcular el paso considerando el overlap
        step = int(patch_size * (1 - overlap))
        print(f"Paso entre parches: {step}")
        
        # Extraer parches
        patch_count = 0
        for y in range(0, height - patch_size + 1, step):
            for x in range(0, width - patch_size + 1, step):
                patch = image[y:y+patch_size, x:x+patch_size]
                if patch.shape == (patch_size, patch_size):
                    patches.append(patch)
                    patch_positions.append((x, y))
                    patch_count += 1
        
        # Si la imagen es más pequeña que patch_size, redimensionar
        if len(patches) == 0:
            print(f"Imagen muy pequeña ({width}x{height}), redimensionando a {patch_size}x{patch_size}")
            image_resized = cv2.resize(image, (patch_size, patch_size))
            patches.append(image_resized)
            patch_positions.append((0, 0))
        
        print(f"Parches extraídos: {len(patches)}")
        return patches, patch_positions, (width, height)
        
    except Exception as e:
        print(f"Error procesando {image_path}: {e}")
        return [], [], None

def hybrid_voting_prediction(image_path, model_path, patch_size=640, overlap=0.4):
    """
    Realizar predicción de una imagen usando votación híbrida sobre parches.
    
    Args:
        image_path: Ruta a la imagen a predecir
        model_path: Ruta al modelo YOLOv8 entrenado
        patch_size: Tamaño de los parches (default 640)
        overlap: Solapamiento entre parches (default 0.4 = 40%)
    
    Returns:
        final_class: Clase final predicha
        final_confidence: Confianza final
        aggregated_probabilities: Probabilidades agregadas
        patch_data: Diccionario con datos de parches individuales
    """
    # Definir nombres de clases
    class_names = ['CITOPLASMATICO', 'MITOTICO', 'NEGATIVO', 'NUCLEAR']
    
    # Cargar modelo
    print(f"Cargando modelo desde: {model_path}")
    model = YOLO(model_path)
    
    # Verificar que la imagen existe
    if not os.path.exists(image_path):
        raise FileNotFoundError(f"La imagen no existe: {image_path}")
    
    # Convertir imagen a escala de grises si es necesario
    print(f"Procesando imagen: {os.path.basename(image_path)}")
    
    # Cargar imagen
    image = cv2.imread(image_path)
    if image is None:
        raise ValueError(f"No se pudo cargar la imagen: {image_path}")
    
    print(f"Imagen original cargada. Shape: {image.shape}")
    
    # Convertir a escala de grises si tiene múltiples canales
    if len(image.shape) == 3:
        if image.shape[2] == 3:
            gray_image = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        elif image.shape[2] == 1:
            gray_image = image[:, :, 0]  # Tomar el único canal
        else:
            gray_image = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    else:
        gray_image = image.copy()
    
    print(f"Imagen convertida a escala de grises. Shape: {gray_image.shape}")
    
    # Guardar temporalmente la imagen en escala de grises
    temp_gray_path = "temp_gray_image.png"
    success = cv2.imwrite(temp_gray_path, gray_image)
    if not success:
        raise ValueError("No se pudo guardar la imagen temporal")
    
    print(f"Imagen temporal guardada: {temp_gray_path}")
    
    # Verificar que se guardó correctamente
    test_load = cv2.imread(temp_gray_path, cv2.IMREAD_GRAYSCALE)
    if test_load is not None:
        print(f"Verificación: imagen temporal shape: {test_load.shape}")
    else:
        print("Error: no se pudo verificar la imagen temporal")
    
    try:
        # Generar parches usando la función segura
        print(f"Generando parches con overlap del {overlap*100}%...")
        patches, patch_positions, original_size = create_patches_safe(
            temp_gray_path, patch_size=patch_size, overlap=overlap
        )
        
        if original_size is None or len(patches) == 0:
            raise ValueError("No se pudieron generar parches de la imagen")
        
        print(f"Se generaron {len(patches)} parches de la imagen")
        print(f"Tamaño original de la imagen: {original_size}")
        
        # Listas para almacenar predicciones
        patch_predictions = []
        patch_confidences = []
        all_probabilities = []
        
        # Predecir cada parche
        print("Realizando predicciones en cada parche...")
        for i, patch in enumerate(patches):
            # Guardar parche temporalmente
            patch_temp_path = f"temp_patch_{i}.png"
            cv2.imwrite(patch_temp_path, patch)
            
            try:
                # Predecir usando la función existente
                pred_class, confidence, probabilities = predict_single_image(
                    patch_temp_path, model, class_names
                )
                
                if pred_class is not None:
                    patch_predictions.append(pred_class)
                    patch_confidences.append(confidence)
                    all_probabilities.append(probabilities)
                    
                    print(f"  Parche {i+1}/{len(patches)}: {pred_class} ({confidence*100:.1f}%)")
                else:
                    print(f"  Parche {i+1}/{len(patches)}: Error en predicción")
                
            finally:
                # Limpiar archivo temporal del parche
                if os.path.exists(patch_temp_path):
                    os.remove(patch_temp_path)
        
        if not patch_predictions:
            raise ValueError("No se pudieron obtener predicciones válidas de los parches")
        
        # VOTACIÓN HÍBRIDA
        print("\nRealizando votación híbrida...")
        
        # Convertir probabilidades a array numpy
        all_probabilities = np.array(all_probabilities)
        patch_confidences = np.array(patch_confidences)
        
        # 1. Votación por mayoría (peso del 60%)
        vote_counts = Counter(patch_predictions)
        majority_class = vote_counts.most_common(1)[0][0]
        majority_weight = 0.6
        
        # 2. Promedio ponderado por confianza (peso del 40%)
        # Crear pesos basados en la confianza
        confidence_weights = patch_confidences / np.sum(patch_confidences)
        weighted_probabilities = np.average(all_probabilities, weights=confidence_weights, axis=0)
        confidence_class = class_names[np.argmax(weighted_probabilities)]
        confidence_weight = 0.4
        
        # 3. Combinar ambos métodos
        # Crear un array de probabilidades finales
        final_probabilities = np.zeros(len(class_names))
        
        # Contribución de votación por mayoría
        majority_idx = class_names.index(majority_class)
        majority_strength = vote_counts[majority_class] / len(patch_predictions)
        final_probabilities[majority_idx] += majority_weight * majority_strength
        
        # Contribución de promedio ponderado
        final_probabilities += confidence_weight * weighted_probabilities
        
        # Normalizar para que sume 1
        final_probabilities = final_probabilities / np.sum(final_probabilities)
        
        # Clase final y confianza
        final_class_idx = np.argmax(final_probabilities)
        final_class = class_names[final_class_idx]
        final_confidence = final_probabilities[final_class_idx]
        
        # Mostrar estadísticas del proceso
        print(f"\nEstadísticas de votación:")
        print(f"  Total de parches procesados: {len(patch_predictions)}")
        print(f"  Votación por mayoría: {majority_class} ({vote_counts[majority_class]}/{len(patch_predictions)} votos)")
        print(f"  Promedio ponderado: {confidence_class}")
        print(f"  Resultado híbrido: {final_class}")
        
        # Preparar datos de parches para devolver
        patch_data = {
            'predictions': patch_predictions,
            'confidences': patch_confidences,
            'probabilities': all_probabilities
        }
        
        return final_class, final_confidence, final_probabilities, patch_data
        
    finally:
        # Limpiar archivo temporal de imagen en escala de grises
        if os.path.exists(temp_gray_path):
            os.remove(temp_gray_path)

def visualize_hybrid_results(image_path, final_class, final_confidence, final_probabilities, class_names):
    """
    Visualizar los resultados de la votación híbrida
    """
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(15, 7))
    
    # Mostrar imagen original
    image = cv2.imread(image_path)
    if len(image.shape) == 3:
        image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    else:
        image_rgb = cv2.cvtColor(image, cv2.COLOR_GRAY2RGB)
    
    ax1.imshow(image_rgb)
    ax1.set_title(f'Imagen Original\n{os.path.basename(image_path)}', 
                  fontsize=14, fontweight='bold')
    ax1.axis('off')
    
    # Gráfico de probabilidades finales
    colors = ['skyblue', 'lightcoral', 'lightgreen', 'mediumpurple']
    bars = ax2.bar(class_names, final_probabilities, color=colors, 
                   alpha=0.8, edgecolor='black', linewidth=1)
    
    # Destacar la clase predicha
    max_idx = np.argmax(final_probabilities)
    bars[max_idx].set_edgecolor('red')
    bars[max_idx].set_linewidth(3)
    
    # Añadir valores en las barras
    for i, (bar, prob) in enumerate(zip(bars, final_probabilities)):
        height = bar.get_height()
        ax2.text(bar.get_x() + bar.get_width()/2., height + 0.02,
                f'{prob:.3f}', ha='center', va='bottom', 
                fontsize=10, fontweight='bold')
    
    ax2.set_ylim(0, 1.1)
    ax2.set_ylabel('Probabilidad Agregada', fontsize=12, fontweight='bold')
    ax2.set_title(f'Votación Híbrida\nPredicción Final: {final_class} ({final_confidence*100:.2f}%)', 
                  fontsize=14, fontweight='bold')
    
    ax2.tick_params(axis='x', rotation=45)
    
    plt.tight_layout()
    plt.show()
    
    # Mostrar resultados detallados
    print("\n" + "="*60)
    print("RESULTADOS DE VOTACIÓN HÍBRIDA")
    print("="*60)
    print(f"Imagen: {os.path.basename(image_path)}")
    print(f"Predicción Final: {final_class}")
    print(f"Confianza Final: {final_confidence*100:.2f}%")
    print(f"\nProbabilidades agregadas:")
    for i, class_name in enumerate(class_names):
        print(f"  {class_name}: {final_probabilities[i]:.4f} ({final_probabilities[i]*100:.2f}%)")
    print("="*60)
