/**
 * DTO para logout de usuario
 * 
 * Estructura requerida para el endpoint POST /logout
 * 
 * Campos:
 * - refresh: Token de refresh que se invalidará
 * 
 * Uso:
 * - El frontend envía el refresh token para invalidarlo
 * - El servidor agrega el token a la blacklist
 * - Previene uso futuro del token revocado
 */

import { IsString, IsNotEmpty } from 'class-validator';

export class LogoutDto {
    @IsString({ message: 'El token de refresh debe ser un texto' })
    @IsNotEmpty({ message: 'El token de refresh es obligatorio' })
    refresh: string;
}
