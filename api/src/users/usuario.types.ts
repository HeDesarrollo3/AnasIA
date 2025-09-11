/**
 * Tipos y enumeraciones para el módulo de usuarios
 * 
 * Definiciones:
 * 
 * DocumentType - Tipos de documento de identidad válidos:
 * - CEDULA: Cédula de ciudadanía
 * - PASAPORTE: Pasaporte internacional
 * - CEDULA_EXTRANJERIA: Cédula de extranjería
 * - TARJETA_IDENTIDAD: Tarjeta de identidad
 * - REGISTRO_CIVIL: Registro civil de nacimiento
 * 
 * UserRole - Roles de usuario en el sistema:
 * - ADMIN: Administrador con todos los permisos
 * - ESTANDAR: Usuario estándar con permisos básicos
 * - MODERADOR: Usuario con permisos intermedios
 * 
 * Configuraciones adicionales:
 * - DOC_CHOICES: Array para formularios frontend con labels legibles
 * - ROLE_CHOICES: Array para selección de roles con labels legibles
 */

export enum DocumentType {
  CEDULA = 'cedula',
  PASAPORTE = 'pasaporte',
  CEDULA_EXTRANJERIA = 'cedula_extranjeria',
  TARJETA_IDENTIDAD = 'tarjeta_identidad',
  REGISTRO_CIVIL = 'registro_civil',
}

export enum UserRole {
  ADMIN = 'admin',
  ESTANDAR = 'estandar',
  MODERADOR = 'moderador',
}

export const DOC_CHOICES = [
  { value: DocumentType.CEDULA, label: 'Cédula' },
  { value: DocumentType.PASAPORTE, label: 'Pasaporte' },
  { value: DocumentType.CEDULA_EXTRANJERIA, label: 'Cédula de Extranjería' },
  { value: DocumentType.TARJETA_IDENTIDAD, label: 'Tarjeta de Identidad' },
  { value: DocumentType.REGISTRO_CIVIL, label: 'Registro Civil' },
];

export const ROLE_CHOICES = [
  { value: UserRole.ADMIN, label: 'Administrador' },
  { value: UserRole.ESTANDAR, label: 'Estándar' },
  { value: UserRole.MODERADOR, label: 'Moderador' },
];
