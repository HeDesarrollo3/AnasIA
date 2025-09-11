/**
 * Estrategia JWT de Passport para protección de rutas
 * 
 * Funcionalidades:
 * - Implementa la estrategia 'jwt' de Passport.js
 * - Valida tokens JWT en rutas protegidas
 * - Verifica blacklist de tokens revocados
 * - Extrae automáticamente tokens del header Authorization
 * 
 * Configuración:
 * - Extracción: Bearer token del header Authorization
 * - Secret: Configurable desde variables de entorno
 * - No ignora expiración: Tokens expirados son rechazados
 * - Callback habilitado: Acceso al request para extraer token
 * 
 * Flujo de validación:
 * 1. PassportJwtAuthGuard activa esta estrategia
 * 2. Passport extrae el token del header Authorization
 * 3. JWT se decodifica y verifica con el secret
 * 4. Se ejecuta validate() con request y payload
 * 5. Se verifica si el token está en blacklist
 * 6. Si es válido, retorna datos del usuario para request.user
 * 
 * Método validate():
 * - Parámetros: req (request), payload (datos del JWT)
 * - Verifica blacklist usando TokenBlacklistService
 * - Retorna: { userId, username } para request.user
 * - Excepción: UnauthorizedException si token está revocado
 * 
 * Seguridad implementada:
 * - Verificación de tokens en blacklist en cada petición
 * - Validación automática de expiración por JWT
 * - Acceso al token completo para verificaciones adicionales
 */

import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { TokenBlacklistService } from "../token-blacklist.service";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        private configService: ConfigService,
        private tokenBlacklistService: TokenBlacklistService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_SECRET'),
            passReqToCallback: true,
        });
    }

    async validate(req: any, payload: { sub: string; username: string }) {
        // Extraer el token del header
        const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
        
        if (token) {
            // Verificar si el token está en la blacklist
            const isBlacklisted = await this.tokenBlacklistService.isTokenBlacklisted(token);
            if (isBlacklisted) {
                throw new UnauthorizedException('Token ha sido revocado');
            }
        }

        return { userId: payload.sub, username: payload.username };
    }
}