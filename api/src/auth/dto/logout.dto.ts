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

export class LogoutDto {
    refresh: string;
}
