/**
 * Tipos y enumeraciones para el módulo de usuarios
 * 
 * Definiciones:
 * 
 * UserRole - Roles de usuario en el sistema:
 * - ADMIN: Administrador con todos los permisos
 * - ESTANDAR: Usuario estándar con permisos básicos
 */

export enum UserRole {
  ADMIN = 'ADMIN',
  ESTANDAR = 'ESTANDAR',
}

export const ROLE_CHOICES = [
  { value: UserRole.ADMIN, label: 'Administrador' },
  { value: UserRole.ESTANDAR, label: 'Estándar' },
];
