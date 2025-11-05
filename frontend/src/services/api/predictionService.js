/**
 * Servicio para manejo de predicciones con la API de FastAPI
 * 
 * Responsabilidades:
 * - Comunicación con la API de predicción
 * - Formateo de datos para envío
 * - Transformación de respuestas
 * - Manejo de errores específicos de predicción
 */

import axios from 'axios';
import { getFormattedClassName, ClassificationLevel } from '../../config/classMapping';

const PREDICTION_API_URL = process.env.REACT_APP_PREDICTION_API_URL;
const PREDICTION_API_KEY = process.env.REACT_APP_API_KEY;

// Cliente específico para la API de predicción (con autenticación por API key)
const predictionClient = axios.create({
  baseURL: PREDICTION_API_URL,
  headers: {
    'Content-Type': 'multipart/form-data',
    'Authorization': `Bearer ${PREDICTION_API_KEY}`
  },
  timeout: 60000, // 60 segundos para predicciones (pueden ser lentas)
});

/**
 * Extrae información de nivel de clasificación de la respuesta del API
 * @param {Object} data - Respuesta de la API de predicción
 * @returns {Object} Información de nivel y clase predicha
 */
const extractClassificationInfo = (data) => {
  // Determinar el nivel de clasificación basado en la respuesta
  let level = ClassificationLevel.GENERAL;
  let prediction = data.prediction || 'DESCONOCIDO';
  
  // Si hay información de clasificación jerárquica en la respuesta
  if (data.classification_level) {
    level = data.classification_level;
  } else if (data.final_prediction) {
    prediction = data.final_prediction;
    level = data.final_level || ClassificationLevel.GENERAL;
  }
  
  return { level, prediction };
};

/**
 * Realiza predicción de imágenes usando la API de FastAPI
 * @param {File[]} imageFiles - Array de archivos de imagen
 * @param {string} analysisType - Tipo de análisis (actualmente solo 'anas')
 * @returns {Promise<Array>} Resultados de predicción formateados
 */
export const predictImages = async (imageFiles, analysisType = 'anas') => {
  try {
    if (!imageFiles || imageFiles.length === 0) {
      throw new Error('No se proporcionaron imágenes para analizar');
    }

    if (!PREDICTION_API_URL) {
      throw new Error('URL de la API de predicción no configurada');
    }

    if (!PREDICTION_API_KEY) {
      throw new Error('API key de predicción no configurada');
    }

    // Procesar cada imagen individualmente
    const predictions = await Promise.all(
      imageFiles.map(async (file) => {
        const formData = new FormData();
        formData.append('file', file);

        try {
          const response = await predictionClient.post('/predict', formData);
          const data = response.data;
          
          // Verificar si la respuesta indica error
          if (data.status === 'error') {
            throw new Error(data.error || 'Error en el procesamiento');
          }
          
          // Extraer información de clasificación
          const { level, prediction } = extractClassificationInfo(data);
          
          // Formatear el nombre de la clase con código AC
          const formattedPattern = getFormattedClassName(prediction, level);
          
          // Obtener porcentaje de confianza
          const confidence = data.confidence || 0;
          const confidencePercentage = data.confidence_percentage || Math.round(confidence * 100);
          
          return {
            fileName: file.name,
            imageUrl: URL.createObjectURL(file),
            confidence: confidencePercentage,
            formattedPattern: formattedPattern,
            rawResponse: data,
            // Datos adicionales para el backend
            classifierPrediction: prediction,
            classificationLevel: level,
            patchStatistics: data.patch_statistics || null,
            classProbabilities: data.class_probabilities || null
          };
        } catch (error) {
          console.error(`Error procesando imagen ${file.name}:`, error);
          
          // Extraer mensaje de error detallado
          let errorMessage = 'Fallo en el análisis';
          if (error.response?.data?.detail) {
            errorMessage = error.response.data.detail;
          } else if (error.message) {
            errorMessage = error.message;
          }
          
          // Retornar resultado de error pero no fallar todo el batch
          return {
            fileName: file.name,
            imageUrl: URL.createObjectURL(file),
            confidence: 0,
            formattedPattern: 'Error en procesamiento',
            details: `Error: ${errorMessage}`,
            error: true
          };
        }
      })
    );

    return predictions;
  } catch (error) {
    console.error('Error en predictImages:', error);
    throw error;
  }
};

const predictionService = {
  predictImages
};

export default predictionService;
