/**
 * Utilidades para transformación de datos de resultados
 * 
 * Funciones para normalizar y transformar datos entre backend y frontend
 */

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
 * Preserva la hora exacta del servidor (UTC) sin conversión a zona horaria local
 * 
 * @param {string|Date} dateTime - Fecha a formatear (en formato ISO 8601)
 * @returns {string} Fecha formateada: "YYYY-MM-DD HH:mm"
 */
export const formatDateTime = (dateTime) => {
  if (!dateTime) return '';
  
  const date = new Date(dateTime);
  
  if (isNaN(date.getTime())) {
    return '';
  }
  
  // Usar métodos UTC para obtener la hora exacta del servidor
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  
  return `${year}-${month}-${day} ${hours}:${minutes}`;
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
 *   prediction: string,
 *   confidencePercentage: number,
 *   status: 'PENDING' | 'VERIFIED',
 *   patient: {
 *     patientId: number,
 *     fullName: string,
 *     documentType: 'CC' | 'TI' | 'CE' | 'PASSPORT',
 *     documentNumber: string
 *   }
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
 *   images: Array
 * }
 */
export const transformBackendResultToFrontend = (backendResult) => {
  if (!backendResult) return null;
  
  const prediction = backendResult.prediction || '';
  
  return {
    id: backendResult.resultId,
    patientName: backendResult.patient?.fullName || 'N/A',
    cedula: backendResult.patient?.documentNumber || 'N/A',
    dateTime: formatDateTime(backendResult.dateAndHour),
    testType: "ANA's", // Por ahora todos son ANA's
    result: getResultStatus(prediction),
    confidence: backendResult.confidencePercentage || 0,
    pattern: prediction,
    resultType: getResultType(prediction),
    status: backendResult.status,
    images: [], // Las imágenes se cargan bajo demanda
    
    // Datos adicionales que pueden ser útiles
    patientId: backendResult.patient?.patientId,
    documentType: backendResult.patient?.documentType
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
  
  const searchLower = searchTerm.toLowerCase();
  
  return results.filter(result => {
    const patientName = result.patientName?.toLowerCase() || '';
    const cedula = result.cedula || '';
    const pattern = result.pattern?.toLowerCase() || '';
    
    return (
      patientName.includes(searchLower) ||
      cedula.includes(searchLower) ||
      pattern.includes(searchLower)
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
