/**
 * DTO (Data Transfer Object) para actualización de usuarios
 * 
 * Define la estructura de datos para actualizar usuarios existentes
 * 
 * Características:
 * - Todos los campos son opcionales (actualización parcial)
 * - No incluye campos inmutables como id, username, password
 * - Permite actualización de información personal y de contacto
 * - Incluye rol y estado activo para administradores
 * 
 * Campos actualizables:
 * - first_name, last_name: Nombres principales
 * - middle_name, second_last_name: Nombres adicionales
 * - email: Correo electrónico (con validación de unicidad)
 * - phone_prefix, phone: Información telefónica
 * - role: Rol del usuario (solo por administradores)
 * - is_active: Estado activo/inactivo (solo por administradores)
 * 
 * Uso típico:
 * - Actualización de perfil por el usuario
 * - Gestión administrativa de usuarios
 * - Cambios de rol y estado
 */

import { UserRole } from '../usuario.types';

export interface UpdateUserDto {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone_prefix?: string;
  phone?: string;
  middle_name?: string;
  second_last_name?: string;
  role?: UserRole;
  is_active?: boolean;
}
