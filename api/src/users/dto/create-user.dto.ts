/**
 * DTO (Data Transfer Object) para creación de usuarios
 * 
 * Define la estructura de datos requerida para crear un nuevo usuario
 * 
 * Campos obligatorios:
 * - username: Nombre de usuario único
 * - first_name, last_name: Nombres y apellidos principales
 * - email: Correo electrónico único
 * - password: Contraseña en texto plano (se hasheará automáticamente)
 * - phone_prefix, phone: Información telefónica completa
 * - document_type, document_number: Identificación oficial
 * 
 * Campos opcionales:
 * - middle_name, second_last_name: Nombres y apellidos adicionales
 * - role: Rol del usuario (por defecto: ESTANDAR)
 * 
 * Validaciones aplicadas en UsersService:
 * - Unicidad de username, email y document_number
 * - Formato y longitud de campos
 * - Validación de contraseña segura
 */

import { DocumentType, UserRole } from '../usuario.types';

export interface CreateUserDto {
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone_prefix: string;
  phone: string;
  document_type: DocumentType;
  document_number: string;
  middle_name?: string;
  second_last_name?: string;
  role?: UserRole;
}
