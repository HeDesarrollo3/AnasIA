/**
 * DTO (Data Transfer Object) para creación de usuarios
 * 
 * Define la estructura de datos requerida para crear un nuevo usuario
 * 
 * Campos obligatorios:
 * - username: Nombre de usuario único
 * - fullName: Nombre completo del usuario
 * - email: Correo electrónico único
 * - password: Contraseña en texto plano (se hasheará automáticamente)
 * - position: Cargo o posición
 * - professionalCard: Tarjeta profesional
 * 
 * Campos opcionales:
 * - role: Rol del usuario (por defecto: ESTANDAR)
 * 
 * Validaciones aplicadas:
 * - Unicidad de username y email (en servicio)
 * - Formato y longitud de campos
 * - Validación de contraseña segura
 */

import { IsString, IsNotEmpty, IsEmail, IsEnum, IsOptional, Length, Matches, MinLength } from 'class-validator';
import { UserRole } from '../../entities/users/usuario.types';

export class CreateUserDto {
  @Matches(/^[a-zA-Z0-9_-]+$/, { message: 'El nombre de usuario solo puede contener letras, números, guiones y guiones bajos' })
  @Length(3, 50, { message: 'El nombre de usuario debe tener entre 3 y 50 caracteres' })
  @IsString({ message: 'El nombre de usuario debe ser un texto' })
  @IsNotEmpty({ message: 'El nombre de usuario es obligatorio' })
  username: string;

  @Length(1, 100, { message: 'El nombre completo debe tener entre 1 y 100 caracteres' })
  @IsString({ message: 'El nombre completo debe ser un texto' })
  @IsNotEmpty({ message: 'El nombre completo es obligatorio' })
  fullName: string;

  @Length(1, 100, { message: 'El email debe tener máximo 100 caracteres' })
  @IsEmail({}, { message: 'El email debe tener un formato válido' })
  @IsNotEmpty({ message: 'El email es obligatorio' })
  email: string;

  @Length(8, 255, { message: 'La contraseña debe tener entre 8 y 255 caracteres' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @IsString({ message: 'La contraseña debe ser un texto' })
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  password: string;

  @Length(1, 100, { message: 'El cargo debe tener entre 1 y 100 caracteres' })
  @IsString({ message: 'El cargo debe ser un texto' })
  @IsNotEmpty({ message: 'El cargo es obligatorio' })
  position: string;

  @Length(1, 50, { message: 'La tarjeta profesional debe tener entre 1 y 50 caracteres' })
  @IsString({ message: 'La tarjeta profesional debe ser un texto' })
  @IsNotEmpty({ message: 'La tarjeta profesional es obligatoria' })
  professionalCard: string;

  @IsEnum(UserRole, { message: 'Rol inválido. Debe ser: ADMIN o ESTANDAR' })
  @IsOptional()
  role?: UserRole;
}
