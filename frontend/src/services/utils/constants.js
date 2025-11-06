/**
 * Constantes centralizadas de la aplicación
 * 
 * Este archivo contiene todas las constantes, mapeos y transformaciones
 * utilizadas en toda la aplicación para mantener el principio DRY
 * (Don't Repeat Yourself) y SRP (Single Responsibility Principle).
 * 
 * Organización:
 * - Diluciones
 * - Tipos de Documento
 * - Géneros
 * - Roles de Usuario
 * - Estados de Resultados
 * - Booleanos
 */

// =============================================================================
// DILUCIONES
// =============================================================================

/**
 * Opciones de dilución disponibles para las muestras
 */
export const DILUTION_OPTIONS = [
  { value: '80', label: '1:80' },
  { value: '160', label: '1:160' },
  { value: '320', label: '1:320' },
  { value: '640', label: '1:640' },
  { value: '1280', label: '1:1280' },
  { value: '2560', label: '1:2560' },
];

/**
 * Mapeo de diluciones (valor → etiqueta)
 */
export const DILUTION_MAP = {
  '80': '1:80',
  '160': '1:160',
  '320': '1:320',
  '640': '1:640',
  '1280': '1:1280',
  '2560': '1:2560',
};

/**
 * Formatea una dilución al formato estándar (1:X)
 * @param {string|number} dilution - Valor de dilución
 * @returns {string} Dilución formateada (ej: "1:5")
 */
export const formatDilution = (dilution) => {
  return DILUTION_MAP[String(dilution)] || `1:${dilution}`;
};

// =============================================================================
// UTILIDADES DE ARCHIVOS
// =============================================================================

/**
 * Extrae el nombre corto del archivo desde una ruta completa
 * Elimina el timestamp y UUID del formato: uuid-timestamp-filename.ext
 * 
 * @param {string} filePath - Ruta completa del archivo
 * @returns {string} Nombre corto del archivo
 * 
 * @example
 * extractShortFilename('abc123-1234567890-imagen.jpg') // 'imagen.jpg'
 * extractShortFilename('/uploads/abc123-1234567890-foto.png') // 'foto.png'
 * extractShortFilename('simple-file.jpg') // 'simple-file.jpg'
 */
export const extractShortFilename = (filePath) => {
  if (!filePath) return '';
  
  // Obtener solo el nombre del archivo (sin directorio)
  const filename = filePath.split(/[/\\]/).pop();
  
  // Patrón para archivos con formato: uuid-timestamp-originalname.ext
  // Captura todo después del segundo guion
  const match = filename.match(/^[a-f0-9-]+-\d+-(.+)$/i);
  
  if (match && match[1]) {
    return match[1]; // Devolver solo el nombre original
  }
  
  // Si no coincide con el patrón, devolver el nombre completo
  return filename;
};

// =============================================================================
// TIPOS DE DOCUMENTO
// =============================================================================

/**
 * Tipos de documento disponibles
 */
export const DOCUMENT_TYPES = [
  { value: 'CC', label: 'Cédula de Ciudadanía' },
  { value: 'TI', label: 'Tarjeta de Identidad' },
  { value: 'CE', label: 'Cédula de Extranjería' },
  { value: 'PA', label: 'Pasaporte' },
  { value: 'RC', label: 'Registro Civil' },
];

/**
 * Mapeo de tipos de documento (código → nombre completo)
 */
export const DOCUMENT_TYPE_MAP = {
  'CC': 'Cédula de Ciudadanía',
  'TI': 'Tarjeta de Identidad',
  'CE': 'Cédula de Extranjería',
  'PA': 'Pasaporte',
  'RC': 'Registro Civil',
};

/**
 * Formatea un tipo de documento a su nombre completo
 * @param {string} documentType - Código del tipo de documento
 * @returns {string} Nombre completo del documento
 */
export const formatDocumentType = (documentType) => {
  return DOCUMENT_TYPE_MAP[documentType] || documentType;
};

/**
 * Formatea un tipo de documento a sus iniciales
 * @param {string} documentType - Código del tipo de documento
 * @returns {string} Iniciales del documento (ej: 'CC', 'TI')
 */
export const getDocumentTypeInitials = (documentType) => {
  return documentType || '';
};

/**
 * Formatea documento completo con iniciales y número
 * @param {string} documentType - Código del tipo de documento
 * @param {string} documentNumber - Número del documento
 * @returns {string} Formato "CC - 1234567890"
 */
export const formatDocumentWithNumber = (documentType, documentNumber) => {
  if (!documentType || !documentNumber) {
    return documentNumber || '-';
  }
  return `${documentType} - ${documentNumber}`;
};

// =============================================================================
// GÉNEROS
// =============================================================================

/**
 * Géneros disponibles
 */
export const GENDERS = [
  { value: 'M', label: 'Masculino' },
  { value: 'F', label: 'Femenino' },
  { value: 'OTHER', label: 'Otro' },
];

/**
 * Mapeo de géneros (código → nombre completo)
 */
export const GENDER_MAP = {
  'M': 'Masculino',
  'F': 'Femenino',
  'O': 'Otro',
  'OTHER': 'Otro',
};

/**
 * Formatea un género a su nombre completo
 * @param {string} gender - Código del género
 * @returns {string} Nombre completo del género
 */
export const formatGender = (gender) => {
  return GENDER_MAP[gender] || gender;
};

// =============================================================================
// ROLES DE USUARIO
// =============================================================================

/**
 * Roles de usuario disponibles
 */
export const USER_ROLES = [
  { value: 'ADMIN', label: 'Administrador', labelFrontend: 'Administrador' },
  { value: 'ESTANDAR', label: 'Estándar', labelFrontend: 'Estándar' },
];

/**
 * Mapeo de roles backend → frontend
 */
export const ROLE_BACKEND_TO_FRONTEND = {
  'ADMIN': 'Administrador',
  'ESTANDAR': 'Estándar',
  'MODERADOR': 'Moderador', // Por si se agrega en el futuro
};

/**
 * Mapeo de roles frontend → backend
 */
export const ROLE_FRONTEND_TO_BACKEND = {
  'Administrador': 'ADMIN',
  'Estándar': 'ESTANDAR',
  'Moderador': 'MODERADOR',
};

/**
 * Formatea un rol del backend al frontend
 * @param {string} roleBackend - Rol en formato backend
 * @returns {string} Rol en formato frontend
 */
export const formatRoleBackendToFrontend = (roleBackend) => {
  return ROLE_BACKEND_TO_FRONTEND[roleBackend] || roleBackend;
};

/**
 * Convierte un rol del frontend al backend
 * @param {string} roleFrontend - Rol en formato frontend
 * @returns {string} Rol en formato backend
 */
export const formatRoleFrontendToBackend = (roleFrontend) => {
  return ROLE_FRONTEND_TO_BACKEND[roleFrontend] || roleFrontend;
};

// =============================================================================
// ESTADOS DE RESULTADOS
// =============================================================================

/**
 * Estados de validación disponibles
 */
export const RESULT_STATUSES = [
  { value: 'PENDING', label: 'Pendiente' },
  { value: 'VERIFIED', label: 'Verificado' },
  { value: 'CORRECTED', label: 'Corregido' },
];

/**
 * Mapeo de estados de resultados
 */
export const RESULT_STATUS_MAP = {
  'PENDING': 'Pendiente',
  'VERIFIED': 'Verificado',
  'CORRECTED': 'Corregido',
};

/**
 * Formatea un estado de resultado
 * @param {string} status - Estado en formato backend
 * @returns {string} Estado en formato legible
 */
export const formatResultStatus = (status) => {
  return RESULT_STATUS_MAP[status] || status || 'Pendiente';
};

// =============================================================================
// ESTADOS DE USUARIO (ACTIVO/INACTIVO)
// =============================================================================

/**
 * Estados de usuario disponibles
 */
export const USER_STATUSES = [
  { value: true, label: 'Activo', labelFrontend: 'Activo' },
  { value: false, label: 'Inactivo', labelFrontend: 'Inactivo' },
];

/**
 * Mapeo de estado boolean → texto
 */
export const USER_STATUS_BACKEND_TO_FRONTEND = {
  true: 'Activo',
  false: 'Inactivo',
};

/**
 * Mapeo de estado texto → boolean
 */
export const USER_STATUS_FRONTEND_TO_BACKEND = {
  'Activo': true,
  'Inactivo': false,
};

/**
 * Formatea un estado de usuario del backend al frontend
 * @param {boolean} isActive - Estado en formato backend (boolean)
 * @returns {string} Estado en formato frontend ('Activo' o 'Inactivo')
 */
export const formatUserStatusBackendToFrontend = (isActive) => {
  return isActive ? 'Activo' : 'Inactivo';
};

/**
 * Convierte un estado de usuario del frontend al backend
 * @param {string} status - Estado en formato frontend
 * @returns {boolean} Estado en formato backend (boolean)
 */
export const formatUserStatusFrontendToBackend = (status) => {
  return status === 'Activo';
};

// =============================================================================
// VALORES BOOLEANOS
// =============================================================================

/**
 * Mapeo de valores booleanos a texto legible
 */
export const BOOLEAN_MAP = {
  'true': 'Sí',
  'True': 'Sí',
  'TRUE': 'Sí',
  'false': 'No',
  'False': 'No',
  'FALSE': 'No',
};

/**
 * Formatea un valor booleano a texto legible
 * @param {boolean|string} value - Valor booleano
 * @returns {string} 'Sí' o 'No'
 */
export const formatBoolean = (value) => {
  if (typeof value === 'boolean') {
    return value ? 'Sí' : 'No';
  }
  return BOOLEAN_MAP[String(value)] || String(value);
};

// =============================================================================
// TIPOS DE ACTIVIDAD (TRAZABILIDAD)
// =============================================================================

/**
 * Tipos de actividad en el sistema de trazabilidad
 */
export const ACTIVITY_TYPES = [
  { value: 'CREATE', label: 'Crear' },
  { value: 'UPDATE', label: 'Actualizar' },
  { value: 'DELETE', label: 'Eliminar' },
];

/**
 * Mapeo de tipos de actividad
 */
export const ACTIVITY_TYPE_MAP = {
  'CREATE': 'Crear',
  'UPDATE': 'Actualizar',
  'DELETE': 'Eliminar',
};

/**
 * Formatea un tipo de actividad
 * @param {string} activityType - Tipo de actividad en formato backend
 * @returns {string} Tipo de actividad en formato legible
 */
export const formatActivityType = (activityType) => {
  return ACTIVITY_TYPE_MAP[activityType] || activityType;
};

// =============================================================================
// TIPOS DE ENTIDAD (TRAZABILIDAD)
// =============================================================================

/**
 * Tipos de entidad en el sistema
 */
export const ENTITY_TYPES = [
  { value: 'USER', label: 'Usuario' },
  { value: 'PATIENT', label: 'Paciente' },
  { value: 'RESULT', label: 'Resultado' },
  { value: 'CORRECTION', label: 'Corrección' },
];

/**
 * Mapeo de tipos de entidad
 */
export const ENTITY_TYPE_MAP = {
  'USER': 'Usuario',
  'PATIENT': 'Paciente',
  'RESULT': 'Resultado',
  'CORRECTION': 'Corrección',
};

/**
 * Formatea un tipo de entidad
 * @param {string} entityType - Tipo de entidad en formato backend
 * @returns {string} Tipo de entidad en formato legible
 */
export const formatEntityType = (entityType) => {
  return ENTITY_TYPE_MAP[entityType] || entityType;
};

// =============================================================================
// ETIQUETAS DE CAMPOS (FIELD LABELS)
// =============================================================================

/**
 * Mapeo de nombres de campos técnicos a etiquetas amigables para el usuario
 * Usado principalmente en trazabilidad y vistas de detalle
 */
export const FIELD_LABELS_MAP = {
  // Campos de resultados y predicciones
  'predictionsCount': 'Cantidad de imágenes analizadas',
  'newPredictionsAdded': 'Nuevas imágenes agregadas',
  'dilutionsUpdated': 'Diluciones modificadas',
  
  // Campos de pacientes
  'patientId': 'ID del paciente',
  'patientFullName': 'Nombre completo del paciente',
  'patientDocumentType': 'Tipo de documento del paciente',
  'patientDocumentNumber': 'Número de documento del paciente',
  'patientGender': 'Género del paciente',
  'patientBirthDate': 'Fecha de nacimiento del paciente',
  'patientEmail': 'Correo electrónico del paciente',
  'patientPhonePrefix': 'Prefijo telefónico del paciente',
  'patientPhoneNumber': 'Número de teléfono del paciente',
  
  // Campos generales
  'status': 'Estado',
  'dateAndHour': 'Fecha y hora',
  'observations': 'Observaciones',
  'fullName': 'Nombre completo',
  'documentType': 'Tipo de documento',
  'documentNumber': 'Número de documento',
  'email': 'Correo electrónico',
  'phoneNumber': 'Número de teléfono',
  'phonePrefix': 'Prefijo telefónico',
  'gender': 'Género',
  'birthDate': 'Fecha de nacimiento',
  'role': 'Rol',
  'username': 'Usuario',
  'position': 'Cargo',
  'isActive': 'Estado activo',
};

/**
 * Obtiene la etiqueta amigable para un nombre de campo
 * @param {string} fieldName - Nombre técnico del campo
 * @returns {string} Etiqueta amigable para mostrar al usuario
 */
export const getFieldLabel = (fieldName) => {
  return FIELD_LABELS_MAP[fieldName] || fieldName;
};

// =============================================================================
// PREFIJOS TELEFÓNICOS
// =============================================================================

/**
 * Prefijos telefónicos comunes (Colombia)
 */
export const PHONE_PREFIXES = [
  { value: '+57', label: '+57 (Colombia)' },
  { value: '+1', label: '+1 (USA/Canadá)' },
  { value: '+34', label: '+34 (España)' },
  { value: '+52', label: '+52 (México)' },
];

const constants = {
  DILUTION_OPTIONS,
  DILUTION_MAP,
  formatDilution,
  
  DOCUMENT_TYPES,
  DOCUMENT_TYPE_MAP,
  formatDocumentType,
  getDocumentTypeInitials,
  formatDocumentWithNumber,
  
  GENDERS,
  GENDER_MAP,
  formatGender,
  
  USER_ROLES,
  ROLE_BACKEND_TO_FRONTEND,
  ROLE_FRONTEND_TO_BACKEND,
  formatRoleBackendToFrontend,
  formatRoleFrontendToBackend,
  
  RESULT_STATUSES,
  RESULT_STATUS_MAP,
  formatResultStatus,
  
  USER_STATUSES,
  USER_STATUS_BACKEND_TO_FRONTEND,
  USER_STATUS_FRONTEND_TO_BACKEND,
  formatUserStatusBackendToFrontend,
  formatUserStatusFrontendToBackend,
  
  BOOLEAN_MAP,
  formatBoolean,
  
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_MAP,
  formatActivityType,
  
  ENTITY_TYPES,
  ENTITY_TYPE_MAP,
  formatEntityType,
  
  FIELD_LABELS_MAP,
  getFieldLabel,
  
  PHONE_PREFIXES,
};

export default constants;
