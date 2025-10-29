/**
 * Utilidades para manejo de datos de trazabilidad
 */

/**
 * Formatea una fecha ISO a formato local legible
 */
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
 */
export const formatDate = (isoDate) => {
  if (!isoDate) return '-';
  
  const date = new Date(isoDate);
  return date.toLocaleDateString('es-CO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
};

/**
 * Determina el tipo de badge según el resultado
 */
export const getResultBadgeType = (result, confidence) => {
  if (result === 'POSITIVO') {
    if (confidence >= 90) return 'success';
    if (confidence >= 75) return 'warning';
    return 'info';
  }
  return 'danger';
};

/**
 * Formatea el resultado con confianza
 */
export const formatResult = (result, confidence) => {
  return `${result} - ${confidence}%`;
};

/**
 * Determina el estado de validación
 */
export const getValidationStatus = (validated) => {
  return validated ? 'Validado' : 'Pendiente';
};

/**
 * Determina el tipo de badge para validación
 */
export const getValidationBadgeType = (validated) => {
  return validated ? 'success' : 'warning';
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
    userRole: item.userPosition,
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
    userRole: userInfo?.position,
    userId: userInfo?.userId,
    
    // Tipo de entidad
    entityType,
    entityTypeLabel,
    
    // Información de la entidad afectada (dinámico)
    patientName: patientInfo?.fullName,
    patientDocumentType: patientInfo?.documentType,
    patientDocument: patientInfo?.documentNumber,
    
    affectedUserName: affectedUserInfo?.fullName,
    affectedUserUsername: affectedUserInfo?.username,
    affectedUserRole: affectedUserInfo?.position,
    affectedUserEmail: affectedUserInfo?.email,
    
    resultPrediction: resultInfo?.prediction,
    resultConfidence: resultInfo?.confidencePercentage,
    resultStatus: resultInfo?.status,
    resultDateTime: resultInfo?.dateAndHour,
    resultObservations: resultInfo?.observations,
    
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
