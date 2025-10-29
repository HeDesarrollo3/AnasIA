/**
 * Utilidades para el manejo y formateo de datos de exámenes
 * Funciones reutilizables para evitar duplicación de código
 */
import { includesIgnoringAccents } from './stringUtils';

/**
 * Formatea una fecha para mostrar en tablas
 * @param {string} dateString - Fecha en formato ISO
 * @returns {string} Fecha formateada en español
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleString('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Formatea fecha y hora para reportes (formato más detallado)
 * @param {string} dateString - Fecha en formato ISO
 * @returns {string} Fecha y hora formateada para reportes
 */
export const formatDateTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

/**
 * Determina el tipo de badge basado en resultado y confianza
 * @param {string} result - Resultado del examen (POSITIVO/NEGATIVO)
 * @param {number} confidence - Porcentaje de confianza
 * @returns {string} Tipo de badge para el componente Badge
 */
export const getResultBadgeType = (result, confidence) => {
  const resultLower = result.toLowerCase();
  const confidenceNum = parseFloat(confidence);
  
  if (resultLower.includes('positivo')) {
    if (confidenceNum >= 90) return 'success';
    if (confidenceNum >= 75) return 'warning';
    return 'info';
  }
  return 'danger';
};

/**
 * Genera el texto completo para mostrar en el badge
 * @param {string} result - Resultado del examen
 * @param {number} confidence - Porcentaje de confianza
 * @returns {string} Texto del badge
 */
export const getResultBadgeText = (result, confidence) => {
  return `${result.toUpperCase()} - ${confidence}%`;
};

/**
 * Busca exámenes por nombre o documento del paciente
 * @param {Array} examData - Array de datos de exámenes
 * @param {string} patientName - Nombre del paciente (opcional)
 * @param {string} patientDocument - Documento del paciente (opcional)
 * @returns {Array} Exámenes filtrados
 */
export const searchExams = (examData, patientName = '', patientDocument = '') => {
  const nameQuery = patientName.trim();
  const documentQuery = patientDocument.trim();

  return examData.filter(exam => {
    const matchesName = !nameQuery || includesIgnoringAccents(exam.patientName, nameQuery);
    const matchesDocument = !documentQuery || exam.patientDocument.includes(documentQuery);
    
    return matchesName && matchesDocument;
  });
};

/**
 * Pagina un array de resultados
 * @param {Array} results - Array de resultados
 * @param {number} page - Página actual (1-indexed)
 * @param {number} pageSize - Tamaño de página
 * @returns {Object} Objeto con resultados paginados y metadatos
 */
export const paginateResults = (results, page = 1, pageSize = 5) => {
  const totalItems = results.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedResults = results.slice(startIndex, endIndex);

  return {
    results: paginatedResults,
    currentPage: page,
    totalPages,
    totalItems,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1
  };
};

/**
 * Simula un delay para operaciones asíncronas (útil para demos)
 * @param {number} delay - Tiempo de delay en milisegundos
 * @returns {Promise} Promise que se resuelve después del delay
 */
export const simulateDelay = (delay = 1000) => {
  return new Promise(resolve => setTimeout(resolve, delay));
};