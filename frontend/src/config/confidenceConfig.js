/**
 * Configuración de colores y estados basados en confianza de predicciones
 * 
 * Define los umbrales y colores para mostrar el nivel de confianza
 * en las predicciones de clasificación de ANAs
 */

/**
 * Umbrales de confianza (en porcentaje)
 */
export const ConfidenceThresholds = {
  HIGH: 95,      // >= 95% - Alta confianza
  MEDIUM: 85,    // 85% - 94.9% - Confianza media
  LOW: 0         // < 85% - Baja confianza
};

/**
 * Tipos de badge según nivel de confianza
 */
export const ConfidenceBadgeType = {
  HIGH: 'success',    // Verde
  MEDIUM: 'warning',  // Amarillo
  LOW: 'danger'       // Rojo
};

/**
 * Colores específicos para cada nivel de confianza
 */
export const ConfidenceColors = {
  HIGH: {
    bg: '#10B981',      // Verde
    bgLight: '#D1FAE5',
    text: '#065F46',
    border: '#34D399'
  },
  MEDIUM: {
    bg: '#F59E0B',      // Amarillo/Ámbar
    bgLight: '#FEF3C7',
    text: '#92400E',
    border: '#FBBF24'
  },
  LOW: {
    bg: '#EF4444',      // Rojo
    bgLight: '#FEE2E2',
    text: '#991B1B',
    border: '#F87171'
  }
};

/**
 * Colores para cada clase general de predicción
 * Para usar en badges de predicción en trazabilidad
 */
export const PredictionClassColors = {
  NUCLEAR: {
    bg: '#3B82F6',      // Azul
    bgLight: '#DBEAFE',
    text: '#1E3A8A',
    border: '#60A5FA'
  },
  CITOPLASMATICO: {
    bg: '#8B5CF6',      // Púrpura
    bgLight: '#EDE9FE',
    text: '#5B21B6',
    border: '#A78BFA'
  },
  MITOTICO: {
    bg: '#EC4899',      // Rosa
    bgLight: '#FCE7F3',
    text: '#9F1239',
    border: '#F472B6'
  },
  NEGATIVO: {
    bg: '#6B7280',      // Gris
    bgLight: '#F3F4F6',
    text: '#1F2937',
    border: '#9CA3AF'
  }
};

/**
 * Determina el nivel de confianza basado en el porcentaje
 * 
 * @param {number} confidencePercentage - Porcentaje de confianza (0-100)
 * @returns {string} Nivel de confianza ('HIGH', 'MEDIUM', 'LOW')
 */
export const getConfidenceLevel = (confidencePercentage) => {
  const confidence = parseFloat(confidencePercentage);
  
  if (isNaN(confidence)) return 'LOW';
  
  if (confidence >= ConfidenceThresholds.HIGH) {
    return 'HIGH';
  } else if (confidence >= ConfidenceThresholds.MEDIUM) {
    return 'MEDIUM';
  } else {
    return 'LOW';
  }
};

/**
 * Obtiene el tipo de badge según el nivel de confianza
 * 
 * @param {number} confidencePercentage - Porcentaje de confianza (0-100)
 * @returns {string} Tipo de badge ('success', 'warning', 'danger')
 */
export const getConfidenceBadgeType = (confidencePercentage) => {
  const level = getConfidenceLevel(confidencePercentage);
  return ConfidenceBadgeType[level];
};

/**
 * Obtiene los colores correspondientes al nivel de confianza
 * 
 * @param {number} confidencePercentage - Porcentaje de confianza (0-100)
 * @returns {Object} Objeto con colores (bg, bgLight, text, border)
 */
export const getConfidenceColors = (confidencePercentage) => {
  const level = getConfidenceLevel(confidencePercentage);
  return ConfidenceColors[level];
};

/**
 * Formatea el texto del badge de confianza
 * 
 * @param {number} confidencePercentage - Porcentaje de confianza (0-100)
 * @returns {string} Texto formateado "Confianza: XX%"
 */
export const formatConfidenceText = (confidencePercentage) => {
  const confidence = parseFloat(confidencePercentage);
  
  if (isNaN(confidence)) return 'Confianza: N/A';
  
  return `Confianza: ${confidence.toFixed(1)}%`;
};

/**
 * Obtiene los colores para una clase de predicción general
 * 
 * @param {string} predictionClass - Clase de predicción (NUCLEAR, CITOPLASMATICO, MITOTICO, NEGATIVO)
 * @returns {Object} Objeto con colores (bg, bgLight, text, border)
 */
export const getPredictionClassColors = (predictionClass) => {
  if (!predictionClass) return PredictionClassColors.NEGATIVO;
  
  const classUpper = predictionClass.toUpperCase();
  
  // Buscar coincidencia exacta primero
  if (PredictionClassColors[classUpper]) {
    return PredictionClassColors[classUpper];
  }
  
  // Buscar por similitud
  if (classUpper.includes('NUCLEAR') || classUpper.includes('NUCLEOLAR')) {
    return PredictionClassColors.NUCLEAR;
  }
  if (classUpper.includes('CITOPLASM')) {
    return PredictionClassColors.CITOPLASMATICO;
  }
  if (classUpper.includes('MITOT')) {
    return PredictionClassColors.MITOTICO;
  }
  if (classUpper.includes('NEGATIV')) {
    return PredictionClassColors.NEGATIVO;
  }
  
  // Por defecto, devolver gris
  return PredictionClassColors.NEGATIVO;
};

/**
 * Obtiene el tipo de badge para una clase de predicción
 * Mapea las clases a tipos de badge estándar
 * 
 * @param {string} predictionClass - Clase de predicción
 * @returns {string} Tipo de badge ('info', 'secondary', 'danger', etc.)
 */
export const getPredictionClassBadgeType = (predictionClass) => {
  if (!predictionClass) return 'secondary';
  
  const classUpper = predictionClass.toUpperCase();
  
  if (classUpper.includes('NUCLEAR') || classUpper.includes('NUCLEOLAR')) {
    return 'info';  // Azul para Nuclear
  }
  if (classUpper.includes('CITOPLASM')) {
    return 'purple';  // Púrpura para Citoplasmático
  }
  if (classUpper.includes('MITOT')) {
    return 'pink';  // Rosa para Mitótico
  }
  if (classUpper.includes('NEGATIV')) {
    return 'secondary';  // Gris para Negativo
  }
  
  return 'secondary';
};

/**
 * Descripción del nivel de confianza en texto legible
 * 
 * @param {number} confidencePercentage - Porcentaje de confianza (0-100)
 * @returns {string} Descripción del nivel
 */
export const getConfidenceLevelDescription = (confidencePercentage) => {
  const level = getConfidenceLevel(confidencePercentage);
  
  const descriptions = {
    HIGH: 'Alta confianza',
    MEDIUM: 'Confianza media',
    LOW: 'Baja confianza'
  };
  
  return descriptions[level] || 'Confianza desconocida';
};
