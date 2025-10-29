/**
 * Validadores para formularios de pacientes
 * Centraliza la lógica de validación siguiendo el principio DRY
 */

/**
 * Validar nombre completo
 * @param {string} value - Nombre a validar
 * @returns {string|null} - Mensaje de error o null si es válido
 */
export const validarNombreCompleto = (value) => {
  if (!value || value.trim() === '') {
    return 'El nombre completo es obligatorio';
  }
  if (value.length < 3) {
    return 'El nombre debe tener al menos 3 caracteres';
  }
  if (value.length > 100) {
    return 'El nombre no puede exceder 100 caracteres';
  }
  if (!/^[a-záéíóúñA-ZÁÉÍÓÚÑ\s]+$/.test(value)) {
    return 'El nombre solo puede contener letras y espacios';
  }
  return null;
};

/**
 * Validar tipo de documento
 * @param {string} value - Tipo de documento a validar
 * @returns {string|null} - Mensaje de error o null si es válido
 */
export const validarTipoDocumento = (value) => {
  if (!value || value.trim() === '') {
    return 'El tipo de documento es obligatorio';
  }
  const tiposValidos = ['CC', 'TI', 'CE', 'PA', 'RC'];
  if (!tiposValidos.includes(value)) {
    return 'Tipo de documento no válido';
  }
  return null;
};

/**
 * Validar número de documento
 * @param {string} value - Número de documento a validar
 * @returns {string|null} - Mensaje de error o null si es válido
 */
export const validarNumeroDocumento = (value) => {
  if (!value || value.trim() === '') {
    return 'El número de documento es obligatorio';
  }
  if (value.length < 5) {
    return 'El número de documento debe tener al menos 5 caracteres';
  }
  if (value.length > 20) {
    return 'El número de documento no puede exceder 20 caracteres';
  }
  if (!/^[a-zA-Z0-9]+$/.test(value)) {
    return 'El número de documento solo puede contener letras y números';
  }
  return null;
};

/**
 * Validar género
 * @param {string} value - Género a validar
 * @returns {string|null} - Mensaje de error o null si es válido
 */
export const validarGenero = (value) => {
  if (!value || value.trim() === '') {
    return 'El género es obligatorio';
  }
  const generosValidos = ['M', 'F', 'OTHER'];
  if (!generosValidos.includes(value)) {
    return 'Género no válido';
  }
  return null;
};

/**
 * Validar fecha de nacimiento
 * @param {string} value - Fecha a validar
 * @returns {string|null} - Mensaje de error o null si es válido
 */
export const validarFechaNacimiento = (value) => {
  if (!value || value.trim() === '') {
    return 'La fecha de nacimiento es obligatoria';
  }
  
  const fecha = new Date(value);
  const hoy = new Date();
  
  if (isNaN(fecha.getTime())) {
    return 'Fecha de nacimiento no válida';
  }
  
  if (fecha > hoy) {
    return 'La fecha de nacimiento no puede ser futura';
  }
  
  // Validar que no sea una fecha muy antigua (más de 120 años)
  const hace120Anos = new Date();
  hace120Anos.setFullYear(hace120Anos.getFullYear() - 120);
  
  if (fecha < hace120Anos) {
    return 'La fecha de nacimiento no puede ser mayor a 120 años';
  }
  
  return null;
};

/**
 * Validar prefijo telefónico
 * @param {string} value - Prefijo a validar
 * @returns {string|null} - Mensaje de error o null si es válido
 */
export const validarPrefijoTelefonico = (value) => {
  if (!value || value.trim() === '') {
    return 'El prefijo telefónico es obligatorio';
  }
  if (!/^\+\d{1,4}$/.test(value)) {
    return 'El prefijo debe tener el formato +XX (ej: +57)';
  }
  return null;
};

/**
 * Validar número de teléfono
 * @param {string} value - Número de teléfono a validar
 * @returns {string|null} - Mensaje de error o null si es válido
 */
export const validarNumeroTelefono = (value) => {
  if (!value || value.trim() === '') {
    return 'El número de teléfono es obligatorio';
  }
  if (value.length < 7) {
    return 'El número de teléfono debe tener al menos 7 dígitos';
  }
  if (value.length > 15) {
    return 'El número de teléfono no puede exceder 15 dígitos';
  }
  if (!/^\d+$/.test(value)) {
    return 'El número de teléfono solo puede contener dígitos';
  }
  return null;
};

/**
 * Validar correo electrónico
 * @param {string} value - Email a validar
 * @returns {string|null} - Mensaje de error o null si es válido
 */
export const validarEmail = (value) => {
  // El email es opcional
  if (!value || value.trim() === '') {
    return null;
  }
  
  if (value.length > 50) {
    return 'El correo electrónico no puede exceder 50 caracteres';
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) {
    return 'Correo electrónico no válido';
  }
  
  return null;
};

/**
 * Objeto con todos los validadores para crear paciente
 */
export const validadoresCrearPaciente = {
  fullName: validarNombreCompleto,
  documentType: validarTipoDocumento,
  documentNumber: validarNumeroDocumento,
  gender: validarGenero,
  birthDate: validarFechaNacimiento,
  phonePrefix: validarPrefijoTelefonico,
  phoneNumber: validarNumeroTelefono,
  email: validarEmail,
};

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
 * Géneros disponibles
 */
export const GENDERS = [
  { value: 'M', label: 'Masculino' },
  { value: 'F', label: 'Femenino' },
  { value: 'OTHER', label: 'Otro' },
];

/**
 * Prefijos telefónicos comunes
 */
export const PHONE_PREFIXES = [
  { value: '+57', label: '+57 (Colombia)' },
  { value: '+1', label: '+1 (USA/Canadá)' },
  { value: '+52', label: '+52 (México)' },
  { value: '+34', label: '+34 (España)' },
  { value: '+54', label: '+54 (Argentina)' },
  { value: '+55', label: '+55 (Brasil)' },
];
