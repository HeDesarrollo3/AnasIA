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
 * 
 * Validaciones:
 * - Todos los campos son opcionales
 * - Si se envían, deben cumplir las validaciones correspondientes
 */

import { IsString, IsEmail, IsEnum, IsBoolean, IsOptional, Length } from 'class-validator';
import { UserRole } from '../../entities/users/usuario.types';

export class UpdateUserDto {
  @Length(1, 100, { message: 'El nombre completo debe tener entre 1 y 100 caracteres' })
  @IsString({ message: 'El nombre completo debe ser un texto' })
  @IsOptional()
  fullName?: string;

  @Length(1, 100, { message: 'El email debe tener máximo 100 caracteres' })
  @IsEmail({}, { message: 'El email debe tener un formato válido' })
  @IsOptional()
  email?: string;

  @Length(1, 100, { message: 'El cargo debe tener entre 1 y 100 caracteres' })
  @IsString({ message: 'El cargo debe ser un texto' })
  @IsOptional()
  position?: string;

  @Length(1, 50, { message: 'La tarjeta profesional debe tener entre 1 y 50 caracteres' })
  @IsString({ message: 'La tarjeta profesional debe ser un texto' })
  @IsOptional()
  professionalCard?: string;

  @IsEnum(UserRole, { message: 'Rol inválido. Debe ser: ADMIN o ESTANDAR' })
  @IsOptional()
  role?: UserRole;

  @IsBoolean({ message: 'El estado activo debe ser un valor booleano (true/false)' })
  @IsOptional()
  isActive?: boolean;
}
