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
 * Mapea las clases de la API a nombres de patrones más amigables
 */
const CLASS_PATTERNS_MAP = {
  'CITOPLASMATICO': 'Citoplasmático',
  'MITOTICO': 'Mitótico', 
  'NEGATIVO': 'Negativo',
  'NUCLEAR': 'Nuclear',
  'HOMOGENEO': 'Homogéneo',
  'NUCLEOLAR': 'Nucleolar',
  'CENTRÔMERICO': 'Centromérico',
  'MOTEADO': 'Moteado'
};

/**
 * Determina el resultado de la predicción basado en la confianza
 */
const getPredictionResult = (prediction, confidence) => {
  if (prediction === 'NEGATIVO') return 'NEGATIVO';
  if (confidence >= 0.7) return 'POSITIVO';
  if (confidence >= 0.5) return 'PROBABLE';
  return 'INCIERTO';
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
          
          // Formatear los datos para compatibilidad con AnalysisResults
          const confidence = data.confidence || 0;
          const confidencePercentage = data.confidence_percentage || Math.round(confidence * 100);
          const prediction = data.prediction || 'DESCONOCIDO';
          const patternName = CLASS_PATTERNS_MAP[prediction] || prediction;
          const result = getPredictionResult(prediction, confidence);
          
          return {
            fileName: file.name,
            imageUrl: URL.createObjectURL(file),
            prediction: result,
            confidence: confidencePercentage,
            pattern: patternName,
            details: `Análisis completado: ${patternName} (${confidencePercentage}% confianza)`,
            rawResponse: data,
            // Datos adicionales de la API
            classifierPrediction: prediction,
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
            prediction: 'ERROR',
            confidence: 0,
            pattern: 'Error en procesamiento',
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
