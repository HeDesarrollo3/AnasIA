/**
 * DTO para listar usuarios de forma paginada
 * 
 * Contiene solo los campos necesarios para visualización en listas
 * 
 * Campos incluidos:
 * - userId: ID del usuario
 * - username: Nombre de usuario
 * - fullName: Nombre completo
 * - email: Correo electrónico
 * - position: Cargo o posición
 * - role: Rol del usuario
 * - lastLogin: Último acceso al sistema
 */

import { UserRole } from '../../entities/users/usuario.types';

export interface UserListDto {
  userId: number;
  username: string;
  fullName: string;
  email: string;
  position: string;
  role: UserRole;
  lastLogin?: Date;
}
