/**
 * DTO para renovación de tokens de acceso
 * 
 * Estructura requerida para el endpoint POST /refresh-access
 * 
 * Campos:
 * - refresh: Token de refresh válido para generar nuevo access token
 * 
 * Flujo de uso:
 * 1. Frontend detecta que access token está próximo a expirar
 * 2. Envía refresh token para obtener nuevo access token
 * 3. Servidor valida refresh token y genera nuevo access token
 * 4. Frontend actualiza su access token sin requerir login
 */

import { IsString, IsNotEmpty } from 'class-validator';

export class RefreshTokenDto {
    @IsString({ message: 'El token de refresh debe ser un texto' })
    @IsNotEmpty({ message: 'El token de refresh es obligatorio' })
    refresh: string;
}
