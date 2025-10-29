/**
 * Validadores centralizados para gestión de usuarios
 * Alineados con las validaciones del backend NestJS
 * 
 * Reglas de validación según DTOs del backend:
 * 
 * CreateUserDto:
 * - username: 3-50 caracteres, solo letras, números, - y _
 * - fullName: 1-100 caracteres
 * - email: formato válido, máximo 100 caracteres
 * - password: 8-255 caracteres
 * - position: 1-100 caracteres
 * - professionalCard: 1-50 caracteres
 * - role: 'ADMIN' o 'ESTANDAR'
 * 
 * UpdateUserDto:
 * - Todos los campos son opcionales
 * - Si se envían, deben cumplir las mismas validaciones
 */

/**
 * Valida el nombre de usuario
 * Regla: 3-50 caracteres, solo letras, números, guiones y guiones bajos
 */
export const validarUsername = (username) => {
  if (!username || username.trim() === '') {
    return 'El nombre de usuario es obligatorio';
  }
  
  const trimmed = username.trim();
  
  if (trimmed.length < 3) {
    return 'El nombre de usuario debe tener al menos 3 caracteres';
  }
  
  if (trimmed.length > 50) {
    return 'El nombre de usuario debe tener máximo 50 caracteres';
  }
  
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return 'El nombre de usuario solo puede contener letras, números, guiones y guiones bajos';
  }
  
  return null;
};

/**
 * Valida el nombre completo
 * Regla: 1-100 caracteres
 */
export const validarFullName = (fullName) => {
  if (!fullName || fullName.trim() === '') {
    return 'El nombre completo es obligatorio';
  }
  
  const trimmed = fullName.trim();
  
  if (trimmed.length < 1) {
    return 'El nombre completo es obligatorio';
  }
  
  if (trimmed.length > 100) {
    return 'El nombre completo debe tener máximo 100 caracteres';
  }
  
  return null;
};

/**
 * Valida el email
 * Regla: formato válido, máximo 100 caracteres
 */
export const validarEmail = (email) => {
  if (!email || email.trim() === '') {
    return 'El email es obligatorio';
  }
  
  const trimmed = email.trim();
  
  if (trimmed.length > 100) {
    return 'El email debe tener máximo 100 caracteres';
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return 'El email debe tener un formato válido';
  }
  
  return null;
};

/**
 * Valida la contraseña
 * Regla: 8-255 caracteres
 */
export const validarPassword = (password) => {
  if (!password || password === '') {
    return 'La contraseña es obligatoria';
  }
  
  if (password.length < 8) {
    return 'La contraseña debe tener al menos 8 caracteres';
  }
  
  if (password.length > 255) {
    return 'La contraseña debe tener máximo 255 caracteres';
  }
  
  return null;
};

/**
 * Valida la confirmación de contraseña
 */
export const validarPasswordConfirm = (password, confirmPassword) => {
  if (!confirmPassword || confirmPassword === '') {
    return 'Debe confirmar la contraseña';
  }
  
  if (password !== confirmPassword) {
    return 'Las contraseñas no coinciden';
  }
  
  return null;
};

/**
 * Valida el cargo/posición
 * Regla: 1-100 caracteres
 */
export const validarPosition = (position) => {
  if (!position || position.trim() === '') {
    return 'El cargo es obligatorio';
  }
  
  const trimmed = position.trim();
  
  if (trimmed.length > 100) {
    return 'El cargo debe tener máximo 100 caracteres';
  }
  
  return null;
};

/**
 * Valida la tarjeta profesional
 * Regla: 1-50 caracteres (opcional en creación)
 */
export const validarProfessionalCard = (professionalCard) => {
  if (!professionalCard || professionalCard.trim() === '') {
    return 'La tarjeta profesional es obligatoria';
  }
  
  const trimmed = professionalCard.trim();
  
  if (trimmed.length > 50) {
    return 'La tarjeta profesional debe tener máximo 50 caracteres';
  }
  
  return null;
};

/**
 * Valida el rol del usuario
 * Regla: debe ser 'ADMIN' o 'ESTANDAR'
 */
export const validarRole = (role) => {
  const rolesValidos = ['ADMIN', 'ESTANDAR'];
  
  if (role && !rolesValidos.includes(role)) {
    return 'Rol inválido. Debe ser: ADMIN o ESTANDAR';
  }
  
  return null;
};

/**
 * Valida el estado activo
 * Regla: debe ser un booleano
 */
export const validarIsActive = (isActive) => {
  if (isActive !== undefined && typeof isActive !== 'boolean') {
    return 'El estado activo debe ser un valor booleano';
  }
  
  return null;
};

/**
 * Validadores para formulario de creación de usuario
 * Todos los campos son obligatorios excepto role
 */
export const validadoresCrearUsuario = {
  username: validarUsername,
  fullName: validarFullName,
  email: validarEmail,
  password: validarPassword,
  confirmPassword: (valor, valores) => validarPasswordConfirm(valores.password, valor),
  position: validarPosition,
  professionalCard: validarProfessionalCard,
  role: validarRole,
};

/**
 * Validadores para formulario de actualización de usuario
 * Todos los campos son opcionales, pero si se envían deben ser válidos
 */
export const validadoresActualizarUsuario = {
  fullName: (valor) => valor ? validarFullName(valor) : null,
  email: (valor) => valor ? validarEmail(valor) : null,
  position: (valor) => valor ? validarPosition(valor) : null,
  professionalCard: (valor) => valor ? validarProfessionalCard(valor) : null,
  role: validarRole,
  isActive: validarIsActive,
};

/**
 * Mapeo de roles del backend al frontend y viceversa
 */
export const roleFrontendToBackend = (roleFrontend) => {
  const mapping = {
    'Administrador': 'ADMIN',
    'Estándar': 'ESTANDAR',
  };
  return mapping[roleFrontend] || roleFrontend;
};

export const roleBackendToFrontend = (roleBackend) => {
  const mapping = {
    'ADMIN': 'Administrador',
    'ESTANDAR': 'Estándar',
  };
  return mapping[roleBackend] || roleBackend;
};

/**
 * Mapeo de estado del backend al frontend y viceversa
 */
export const statusFrontendToBackend = (statusFrontend) => {
  return statusFrontend === 'Activo';
};

export const statusBackendToFrontend = (isActive) => {
  return isActive ? 'Activo' : 'Inactivo';
};
