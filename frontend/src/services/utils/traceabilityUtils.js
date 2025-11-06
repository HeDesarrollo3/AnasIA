import { 
  getConfidenceBadgeType, 
  formatConfidenceText 
} from '../../config/confidenceConfig';

import {
  formatBoolean,
  formatResultStatus,
  formatRoleBackendToFrontend,
  formatDocumentType,
  formatGender,
  formatDilution,
  getFieldLabel,
} from './constants';

import { formatearSoloFecha } from './dateUtils';
import { getFormattedClassName } from '../../config/classMapping';

export { getFieldLabel };

export const formatDateTime = (isoDate) => {
  if (!isoDate) return '-';
  
  const date = new Date(isoDate);
  const dateStr = date.toLocaleDateString('es-CO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  const timeStr = date.toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit'
  });
  
  return `${dateStr} ${timeStr}`;
};

/**
 * Formatea solo la fecha sin hora
 * Usa la función centralizada de dateUtils
 */
export const formatDate = (isoDate) => {
  return formatearSoloFecha(isoDate);
};

/**
 * Determina el tipo de badge según el nivel de confianza
 * ACTUALIZADO: Ahora usa la configuración centralizada de confianza
 */
export const getResultBadgeType = (result, confidence) => {
  return getConfidenceBadgeType(confidence);
};

/**
 * Formatea el resultado con confianza
 * ACTUALIZADO: Ahora usa el formato estándar de confianza
 */
export const formatResult = (result, confidence) => {
  return formatConfidenceText(confidence);
};

/**
 * Determina el estado de validación
 */
export const getValidationStatus = (status) => {
  const statusMap = {
    'PENDING': 'Pendiente',
    'VERIFIED': 'Verificado',
    'CORRECTED': 'Corregido'
  };
  return statusMap[status] || status || 'Pendiente';
};

/**
 * Determina el tipo de badge para validación
 */
export const getValidationBadgeType = (status) => {
  const typeMap = {
    'PENDING': 'warning',
    'VERIFIED': 'success',
    'CORRECTED': 'info'
  };
  return typeMap[status] || 'warning';
};

/**
 * Formatea valores de campos para mostrar de forma legible
 * Convierte valores técnicos (PENDING, True, False, etc.) a formato amigable
 * 
 * @param {string} fieldName - Nombre del campo
 * @param {any} value - Valor a formatear
 * @returns {string} Valor formateado para mostrar
 */
export const formatFieldValue = (fieldName, value) => {
  // Si el valor es null, undefined o string vacío
  if (value === null || value === undefined || value === '') {
    return '(vacío)';
  }

  // Convertir a string para procesamiento
  const strValue = String(value).trim();

  // Manejar string "null" o "undefined" literal
  if (strValue === 'null' || strValue === 'undefined') {
    return '(vacío)';
  }
  
  // Si está vacío después de trim
  if (!strValue) {
    return '(vacío)';
  }

  // Obtener el nombre del campo en minúsculas al inicio
  const lowerFieldName = fieldName ? fieldName.toLowerCase() : '';

  // Formatear booleanos usando constantes centralizadas
  const booleanResult = formatBoolean(strValue);
  if (booleanResult !== strValue) {
    return booleanResult;
  }

  // Formatear estados de resultados usando constantes centralizadas
  // Soporta tanto 'status' como 'resultStatus'
  if (lowerFieldName.includes('status') || lowerFieldName.includes('estado')) {
    const statusResult = formatResultStatus(strValue);
    if (statusResult !== strValue) {
      return statusResult;
    }
  }

  // Formatear roles de usuario usando constantes centralizadas
  const roleResult = formatRoleBackendToFrontend(strValue);
  if (roleResult !== strValue) {
    return roleResult;
  }

  // Formatear tipos de documento usando constantes centralizadas
  const documentResult = formatDocumentType(strValue);
  if (documentResult !== strValue) {
    return documentResult;
  }

  // Formatear género usando constantes centralizadas
  const genderResult = formatGender(strValue);
  if (genderResult !== strValue) {
    return genderResult;
  }

  // Formatear predicciones (originalPrediction, correctedPrediction, prediction)
  if (lowerFieldName.includes('prediction') || lowerFieldName.includes('predicción')) {
    const formattedPrediction = getFormattedClassName(strValue);
    if (formattedPrediction !== strValue) {
      return formattedPrediction;
    }
  }

  // Formatear correctionsCount y predictionsCount
  if (lowerFieldName === 'correctionscount' || lowerFieldName === 'correcciones') {
    const count = parseInt(strValue);
    return `${strValue} corrección${count !== 1 ? 'es' : ''}`;
  }
  
  if (lowerFieldName === 'predictionscount' || lowerFieldName.includes('cantidad')) {
    const count = parseInt(strValue);
    if (!isNaN(count)) {
      return `${strValue} imagen${count !== 1 ? 'es' : ''}`;
    }
  }
  
  if (lowerFieldName === 'newpredictionsadded' || lowerFieldName.includes('nuevas')) {
    const count = parseInt(strValue);
    if (!isNaN(count)) {
      return `${strValue} nueva${count !== 1 ? 's' : ''} imagen${count !== 1 ? 'es' : ''}`;
    }
  }

  // Formatear dilución (campos que contienen 'dilution' o 'dilución')
  if (lowerFieldName.includes('dilution') || lowerFieldName.includes('dilución')) {
    const dilutionResult = formatDilution(strValue);
    if (dilutionResult !== strValue) {
      return dilutionResult;
    }
  }

  // Formatear tipo de documento con número (si el campo es documentType y hay documentNumber)
  if (lowerFieldName.includes('documenttype') || lowerFieldName.includes('tipodocumento')) {
    const docTypeResult = formatDocumentType(strValue);
    if (docTypeResult !== strValue) {
      return docTypeResult;
    }
  }

  // Formatear números de teléfono (combinar prefijo + número si es posible)
  if (lowerFieldName.includes('phonenumber') || lowerFieldName.includes('numerotelefono')) {
    // Solo mostrar el número, el prefijo se mostrará en otro campo
    return strValue;
  }

  // Formatear fechas (date, dateAndHour, resultDateAndHour, etc.)
  if (lowerFieldName.includes('date') || lowerFieldName.includes('fecha') || lowerFieldName.includes('birth') || lowerFieldName.includes('hour')) {
    // Intentar parsear como fecha
    const dateValue = new Date(value);
    if (!isNaN(dateValue.getTime())) {
      // Si es fecha de nacimiento, usar solo fecha (sin hora)
      if (lowerFieldName.includes('birth') || lowerFieldName.includes('nacimiento')) {
        return formatDate(dateValue);
      }
      // Para otras fechas, usar fecha y hora
      return formatDateTime(dateValue);
    }
  }

  // Devolver valor original formateado
  return strValue;
};

/**
 * Exporta datos a formato CSV
 */
export const exportToCSV = (data, filename = 'trazabilidad.csv') => {
  if (!data || data.length === 0) {
    console.warn('No hay datos para exportar');
    return;
  }

  // Definir headers
  const headers = [
    'ID',
    'Usuario',
    'ID Usuario',
    'Fecha y Hora',
    'Paciente',
    'Documento',
    'Tipo de Prueba',
    'Resultado',
    'Confianza (%)',
    'Estado Validación',
    'Validado Por',
    'Fecha Validación',
    'Observaciones'
  ];

  // Convertir datos a filas CSV
  const rows = data.map(record => [
    record.id,
    record.userName,
    record.userId,
    formatDateTime(record.dateTime),
    record.patientName,
    record.patientDocument,
    record.testType,
    record.result,
    record.confidence,
    getValidationStatus(record.validated),
    record.validatedBy || '-',
    record.validationDate ? formatDateTime(record.validationDate) : '-',
    record.observations || '-'
  ]);

  // Crear contenido CSV
  const csvContent = [
    headers.join(','),
    ...rows.map(row => 
      row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    )
  ].join('\n');

  // Crear y descargar archivo
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Exporta datos a formato Excel (usando formato CSV con extensión .xls)
 * Para una exportación Excel real, se necesitaría una librería como xlsx
 */
export const exportToExcel = (data, filename = 'trazabilidad.xls') => {
  exportToCSV(data, filename);
};

/**
 * Valida si una fecha es válida
 */
export const isValidDate = (dateString) => {
  if (!dateString) return false;
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
};

/**
 * Obtiene el rango de fechas de los datos
 */
export const getDateRange = (data) => {
  if (!data || data.length === 0) {
    return { min: null, max: null };
  }

  const dates = data.map(record => new Date(record.dateTime));
  return {
    min: new Date(Math.min(...dates)),
    max: new Date(Math.max(...dates))
  };
};

/**
 * Cuenta registros por tipo de prueba
 */
export const countByTestType = (data) => {
  return data.reduce((acc, record) => {
    acc[record.testType] = (acc[record.testType] || 0) + 1;
    return acc;
  }, {});
};

/**
 * Cuenta registros por estado de validación
 */
export const countByValidationStatus = (data) => {
  return {
    validated: data.filter(r => r.validated).length,
    pending: data.filter(r => !r.validated).length
  };
};

/**
 * Transforma los datos de la API de trazabilidad (lista) al formato del frontend
 * 
 * @param {Array} backendData - Array de TraceabilityListDto del backend
 * @returns {Array} Array transformado para el frontend
 */
export const transformTraceabilityListFromBackend = (backendData) => {
  if (!backendData || !Array.isArray(backendData)) {
    return [];
  }

  return backendData.map(item => ({
    id: item.traceabilityId,
    userName: item.userFullName,
    userRole: item.userRole || 'N/A',
    dateTime: item.dateAndHour,
    activityType: item.activityTypeLabel
  }));
};

/**
 * Transforma el detalle de trazabilidad de la API al formato del frontend
 * 
 * @param {Object} backendDetail - TraceabilityDetailDto del backend
 * @returns {Object} Objeto transformado para el frontend
 */
export const transformTraceabilityDetailFromBackend = (backendDetail) => {
  if (!backendDetail) {
    return null;
  }

  const {
    traceabilityId,
    generalInfo,
    userInfo,
    entityType,
    entityTypeLabel,
    patientInfo,
    affectedUserInfo,
    resultInfo,
    fieldChanges
  } = backendDetail;

  // Estructura base
  const transformed = {
    id: traceabilityId,
    
    // Información general
    dateTime: generalInfo?.dateAndHour,
    activityType: generalInfo?.activityTypeLabel,
    
    // Usuario que realizó la actividad
    userName: userInfo?.fullName,
    userRole: userInfo?.role || 'N/A',
    userId: userInfo?.userId,
    
    // Tipo de entidad
    entityType,
    entityTypeLabel,
    
    // Información completa del paciente afectado
    patientName: patientInfo?.fullName,
    patientDocumentType: patientInfo?.documentType,
    patientDocument: patientInfo?.documentNumber,
    patientGender: patientInfo?.gender,
    patientDateOfBirth: patientInfo?.birthDate,
    patientEmail: patientInfo?.email,
    patientPhonePrefix: patientInfo?.phonePrefix,
    patientPhoneNumber: patientInfo?.phoneNumber,
    
    affectedUserName: affectedUserInfo?.fullName,
    affectedUserUsername: affectedUserInfo?.username,
    affectedUserRole: affectedUserInfo?.role || 'N/A',
    affectedUserEmail: affectedUserInfo?.email,
    
    resultStatus: resultInfo?.status,
    resultDateTime: resultInfo?.dateAndHour,
    resultObservations: resultInfo?.observations,
    predictionsCount: resultInfo?.predictionsCount,
    predictions: resultInfo?.predictions || [],
    newPredictionsAdded: resultInfo?.newPredictionsAdded || 0,
    addedPredictions: resultInfo?.addedPredictions || [],
    originalResultDateTime: resultInfo?.originalResultDateTime,
    
    // Campos modificados (array de cambios)
    fieldChanges: fieldChanges || []
  };

  // Agregar propiedades dinámicas para cada campo modificado
  // Esto facilita el acceso en los componentes visuales
  if (fieldChanges && Array.isArray(fieldChanges)) {
    fieldChanges.forEach(change => {
      const fieldKey = change.fieldName;
      transformed[`previous${fieldKey.charAt(0).toUpperCase() + fieldKey.slice(1)}`] = change.previousValue;
      transformed[`current${fieldKey.charAt(0).toUpperCase() + fieldKey.slice(1)}`] = change.newValue;
    });
  }

  return transformed;
};
