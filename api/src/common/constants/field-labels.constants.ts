/**
 * Constantes para etiquetas de campos en español
 * 
 * Este archivo centraliza todos los mapeos de nombres técnicos de campos
 * a sus etiquetas amigables en español para el usuario.
 * 
 * Se usa principalmente en:
 * - Trazabilidad (TraceabilityService)
 * - Reportes y exportaciones
 * - Mensajes de validación
 * 
 * Principios:
 * - DRY: Una sola fuente de verdad para los labels
 * - SRP: Responsabilidad única de mapear nombres técnicos a español
 * - Mantenibilidad: Fácil de actualizar y extender
 */

/**
 * Mapeo completo de campos técnicos a etiquetas en español
 */
export const FIELD_LABELS: Record<string, string> = {
  // ============================================================================
  // CAMPOS DE USUARIO
  // ============================================================================
  username: 'Nombre de usuario',
  fullName: 'Nombre completo',
  email: 'Correo electrónico',
  professionalCard: 'Tarjeta profesional',
  role: 'Rol',
  isActive: 'Activo',
  position: 'Cargo',
  
  // ============================================================================
  // CAMPOS DE PACIENTE
  // ============================================================================
  documentType: 'Tipo de documento',
  documentNumber: 'Número de documento',
  gender: 'Género',
  birthDate: 'Fecha de nacimiento',
  phonePrefix: 'Prefijo telefónico',
  phoneNumber: 'Número de teléfono',
  
  // ============================================================================
  // CAMPOS DE RESULTADO Y PREDICCIONES
  // ============================================================================
  prediction: 'Predicción',
  confidencePercentage: 'Porcentaje de confianza',
  observations: 'Observaciones',
  status: 'Estado',
  patientId: 'ID del paciente',
  userId: 'ID del usuario',
  dateAndHour: 'Fecha y hora',
  predictionsCount: 'Cantidad de imágenes analizadas',
  correctionsCount: 'Cantidad de correcciones realizadas',
  dilution: 'Dilución',
  imagePath: 'Ruta de imagen',
  
  // ============================================================================
  // CAMPOS DE RESULTADO CON PREFIJO (Para correcciones)
  // ============================================================================
  resultId: 'ID del resultado',
  resultStatus: 'Estado del resultado',
  resultDateAndHour: 'Fecha y hora del resultado',
  resultObservations: 'Observaciones del resultado',
  
  // ============================================================================
  // CAMPOS DE CORRECCIÓN
  // ============================================================================
  predictionId: 'ID de predicción',
  originalPrediction: 'Predicción original',
  correctedPrediction: 'Predicción corregida',
  correctedBy: 'Corregido por',
  correctedResultId: 'ID de corrección',
  
  // ============================================================================
  // CAMPOS DE OPERACIONES (Trazabilidad)
  // ============================================================================
  newPredictionsAdded: 'Nuevas imágenes agregadas',
  addedPredictions: 'Predicciones agregadas',
  // dilutionsUpdated se maneja dinámicamente como dilutionUpdated_N
  
  // ============================================================================
  // CAMPOS DE PACIENTE CON PREFIJO (Para resultados)
  // ============================================================================
  patientFullName: 'Nombre completo del paciente',
  patientDocumentType: 'Tipo de documento del paciente',
  patientDocumentNumber: 'Número de documento del paciente',
  patientGender: 'Género del paciente',
  patientBirthDate: 'Fecha de nacimiento del paciente',
  patientEmail: 'Correo electrónico del paciente',
  patientPhonePrefix: 'Prefijo telefónico del paciente',
  patientPhoneNumber: 'Número de teléfono del paciente',
};

/**
 * Obtiene la etiqueta amigable para un campo técnico
 * Soporta campos dinámicos con patrones especiales
 * 
 * @param fieldName - Nombre técnico del campo
 * @returns Etiqueta en español o el nombre original si no existe mapeo
 * 
 * @example
 * getFieldLabel('username') // 'Nombre de usuario'
 * getFieldLabel('patientFullName') // 'Nombre completo del paciente'
 * getFieldLabel('dilutionUpdated_0') // 'Dilución modificada'
 * getFieldLabel('unknownField') // 'unknownField'
 */
export function getFieldLabel(fieldName: string): string {
  // Manejar campos dinámicos con patrón dilutionUpdated_N
  if (fieldName.startsWith('dilutionUpdated_')) {
    return 'Dilución modificada';
  }
  
  // Buscar en el mapeo estático
  return FIELD_LABELS[fieldName] || fieldName;
}
