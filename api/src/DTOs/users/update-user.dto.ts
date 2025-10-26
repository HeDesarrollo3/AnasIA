/**
 * DTO (Data Transfer Object) para actualización de usuarios
 * 
 * Define la estructura de datos para actualizar usuarios existentes
 * 
 * Características:
 * - Todos los campos son opcionales (actualización parcial)
 * - No incluye campos inmutables como userId, username, password, lastLogin
 * - Permite actualización de información personal
 * - Incluye rol y estado activo para administradores
 * 
 * Campos actualizables:
 * - fullName: Nombre completo
 * - email: Correo electrónico (con validación de unicidad)
 * - position: Cargo o posición
 * - professionalCard: Tarjeta profesional
 * - role: Rol del usuario (solo por administradores)
 * - isActive: Estado activo/inactivo (solo por administradores)
 * 
 * Uso típico:
 * - Actualización de perfil por el usuario
 * - Gestión administrativa de usuarios
 * - Cambios de rol y estado
 */

import { UserRole } from '../../entities/users/usuario.types';

export class UpdateUserDto {
  fullName?: string;
  email?: string;
  position?: string;
  professionalCard?: string;
  role?: UserRole;
  isActive?: boolean;
}
