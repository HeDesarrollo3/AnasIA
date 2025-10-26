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
 * Validaciones aplicadas en UsersService:
 * - Unicidad de username y email
 * - Formato y longitud de campos
 * - Validación de contraseña segura
 */

import { UserRole } from '../../entities/users/usuario.types';

export class CreateUserDto {
  username: string;
  fullName: string;
  email: string;
  password: string;
  position: string;
  professionalCard: string;
  role?: UserRole;
}
