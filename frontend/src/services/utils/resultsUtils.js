/**
 * Utilidades para transformación de datos de resultados
 * 
 * Funciones para normalizar y transformar datos entre backend y frontend
 */
import { includesIgnoringAccents } from './stringUtils';
import { formatearFecha } from './dateUtils';

/**
 * Mapea el tipo de patrón al tipo de resultado visual
 * 
 * @param {string} prediction - Predicción del resultado
 * @returns {string} Tipo de resultado para UI: success | warning | danger
 */
export const getResultType = (prediction) => {
  const predictionLower = prediction?.toLowerCase() || '';
  
  // Nuclear, Citoplasmático -> Alta confianza (verde)
  if (predictionLower.includes('nuclear') || predictionLower.includes('citoplasm')) {
    return 'success';
  }
  
  // Mitótico -> Atención media (amarillo)
  if (predictionLower.includes('mitot') || predictionLower.includes('mitotico')) {
    return 'warning';
  }
  
  // Negativo -> Requiere atención (rojo)
  if (predictionLower.includes('negativo')) {
    return 'danger';
  }
  
  // Por defecto
  return 'success';
};

/**
 * Determina si un resultado es positivo o negativo
 * 
 * @param {string} prediction - Predicción del resultado
 * @returns {string} POSITIVO | NEGATIVO
 */
export const getResultStatus = (prediction) => {
  const predictionLower = prediction?.toLowerCase() || '';
  return predictionLower.includes('negativo') ? 'NEGATIVO' : 'POSITIVO';
};

/**
 * Formatea fecha y hora al formato requerido por la UI
 * Usa la función centralizada de dateUtils para mantener consistencia
 * 
 * @param {string|Date} dateTime - Fecha a formatear (en formato ISO 8601)
 * @returns {string} Fecha formateada: "DD/MM/YYYY HH:mm"
 */
export const formatDateTime = (dateTime) => {
  return formatearFecha(dateTime);
};

/**
 * Transforma un resultado del backend al formato esperado por el frontend
 *
 * @param {Object} backendResult - Resultado desde el backend (ResultListDto)
 * @returns {Object} Resultado en formato frontend
 *
 * Formato backend (ResultListDto):
 * {
 *   resultId: number,
 *   dateAndHour: Date,
 *   status: 'PENDING' | 'VERIFIED',
 *   patient: {
 *     patientId: number,
 *     fullName: string,
 *     documentType: 'CC' | 'TI' | 'CE' | 'PASSPORT',
 *     documentNumber: string
 *   },
 *   user: {
 *     userId: number,
 *     fullName: string,
 *     username: string
 *   },
 *   predictionsCount: number
 * }
 *
 * Formato frontend:
 * {
 *   id: number,
 *   patientName: string,
 *   cedula: string,
 *   dateTime: string,
 *   testType: string,
 *   result: string,
 *   confidence: number,
 *   pattern: string,
 *   resultType: string,
 *   status: string,
 *   userFullName: string,
 *   username: string,
 *   images: Array
 * }
 */
export const transformBackendResultToFrontend = (backendResult) => {
  if (!backendResult) return null;

  // Determinar el patrón y resultado basado en el conteo de predicciones
  const count = backendResult.predictionsCount || 0;
  const pattern = count > 0 ? `${count} ${count === 1 ? 'imagen' : 'imágenes'}` : 'Sin imágenes';
  const result = count > 0 ? 'Pendiente de verificación' : 'N/A';

  return {
    id: backendResult.resultId,
    patientName: backendResult.patient?.fullName || 'N/A',
    cedula: backendResult.patient?.documentNumber || 'N/A',
    documentType: backendResult.patient?.documentType || 'CC',
    dateTime: formatDateTime(backendResult.dateAndHour),
    testType: "ANA's", // Por ahora todos son ANA's
    result: result, // Mostrar estado basado en conteo
    confidence: 0, // No disponible en lista
    pattern: pattern, // Mostrar conteo de imágenes
    resultType: count > 0 ? 'warning' : 'info', // warning (amarillo) si hay predicciones
    status: backendResult.status,
    predictionsCount: count,

    // Información del usuario que realizó el examen
    userFullName: backendResult.user?.fullName || 'N/A',
    username: backendResult.user?.username || 'N/A',
    userId: backendResult.user?.userId,

    // Datos adicionales que pueden ser útiles
    patientId: backendResult.patient?.patientId,

    // Información de contacto del paciente
    patientEmail: backendResult.patient?.email,
    patientPhoneNumber: backendResult.patient?.phoneNumber,
    patientPhonePrefix: backendResult.patient?.phonePrefix
  };
};

/**
 * Transforma un array de resultados del backend
 * 
 * @param {Array} backendResults - Array de resultados desde el backend
 * @returns {Array} Array de resultados transformados
 */
export const transformBackendResultsToFrontend = (backendResults) => {
  if (!Array.isArray(backendResults)) {
    return [];
  }
  
  return backendResults
    .map(transformBackendResultToFrontend)
    .filter(result => result !== null);
};

/**
 * Valida si un resultado tiene todos los campos necesarios
 * 
 * @param {Object} result - Resultado a validar
 * @returns {boolean} true si es válido
 */
export const isValidResult = (result) => {
  if (!result) return false;
  
  return !!(
    result.resultId &&
    result.prediction &&
    result.patient?.fullName &&
    result.patient?.documentNumber
  );
};

/**
 * Obtiene el color asociado a un patrón
 * 
 * @param {string} pattern - Patrón del resultado
 * @returns {string} Color hexadecimal
 */
export const getPatternColor = (pattern) => {
  const patternLower = pattern?.toLowerCase() || '';
  
  if (patternLower.includes('nuclear')) return '#10b981'; // Verde
  if (patternLower.includes('citoplasm')) return '#10b981'; // Verde
  if (patternLower.includes('mitot')) return '#f59e0b'; // Amarillo
  if (patternLower.includes('negativo')) return '#ef4444'; // Rojo
  
  return '#6b7280'; // Gris por defecto
};

/**
 * Filtra resultados por término de búsqueda
 * 
 * @param {Array} results - Array de resultados
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Array} Resultados filtrados
 */
export const filterResultsBySearchTerm = (results, searchTerm) => {
  if (!searchTerm || !Array.isArray(results)) {
    return results;
  }
  
  const searchNormalized = searchTerm.trim();
  
  return results.filter(result => {
    const patientName = result.patientName || '';
    const cedula = result.cedula || '';
    const pattern = result.pattern || '';
    
    return (
      includesIgnoringAccents(patientName, searchNormalized) ||
      cedula.includes(searchNormalized) ||
      includesIgnoringAccents(pattern, searchNormalized)
    );
  });
};

/**
 * Obtiene estadísticas de un conjunto de resultados
 * 
 * @param {Array} results - Array de resultados
 * @returns {Object} Estadísticas calculadas
 */
export const getResultsStatistics = (results) => {
  if (!Array.isArray(results) || results.length === 0) {
    return {
      total: 0,
      pending: 0,
      verified: 0,
      positive: 0,
      negative: 0,
      averageConfidence: 0
    };
  }
  
  const stats = results.reduce((acc, result) => {
    // Estados
    if (result.status === 'PENDING') acc.pending++;
    if (result.status === 'VERIFIED') acc.verified++;
    
    // Resultados
    if (result.result === 'POSITIVO') acc.positive++;
    if (result.result === 'NEGATIVO') acc.negative++;
    
    // Confianza
    acc.totalConfidence += result.confidence || 0;
    
    return acc;
  }, {
    total: results.length,
    pending: 0,
    verified: 0,
    positive: 0,
    negative: 0,
    totalConfidence: 0
  });
  
  stats.averageConfidence = stats.total > 0 
    ? Math.round(stats.totalConfidence / stats.total) 
    : 0;
  
  delete stats.totalConfidence;
  
  return stats;
};
