/**
 * DTO para obtener un usuario completo
 * 
 * Incluye todos los campos de la entidad usuario excepto la contraseña
 * 
 * Campos incluidos:
 * - userId: ID del usuario
 * - username: Nombre de usuario
 * - fullName: Nombre completo
 * - email: Correo electrónico
 * - position: Cargo o posición
 * - professionalCard: Tarjeta profesional
 * - role: Rol del usuario
 * - isActive: Estado activo/inactivo
 * - dateJoined: Fecha de registro
 * - lastLogin: Último acceso al sistema
 */

import { UserRole } from '../../entities/users/usuario.types';

export interface UserDetailDto {
  userId: number;
  username: string;
  fullName: string;
  email: string;
  position: string;
  professionalCard: string;
  role: UserRole;
  isActive: boolean;
  dateJoined: Date;
  lastLogin?: Date;
}
