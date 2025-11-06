/**
 * Servicio principal de autenticación
 * 
 * Funcionalidades principales:
 * - Autenticación de usuarios con username/password
 * - Generación de tokens JWT (acceso y refresh)
 * - Renovación de tokens de acceso expirados
 * - Logout seguro con blacklist de tokens
 * - Validación de credenciales y usuarios activos
 * 
 * Flujo de autenticación:
 * 1. validateUser(): Verifica credenciales y actualiza last_login
 * 2. signIn(): Genera par de tokens (access + refresh)
 * 3. refreshAccessToken(): Renueva token de acceso usando refresh token
 * 4. logout(): Invalida refresh token agregándolo a blacklist
 * 
 * Seguridad implementada:
 * - Verificación de tokens en blacklist
 * - Validación de tipos de token (access vs refresh)
 * - Verificación de usuario activo en renovación
 * - Manejo de tokens expirados e inválidos
 * 
 * Configuración de tokens:
 * - Tiempos de expiración configurables vía variables de entorno
 * - JWT_ACCESS_EXPIRATION: Duración del token de acceso (default: 15m)
 * - JWT_REFRESH_EXPIRATION: Duración del token de refresh (default: 7d)
 * 
 * Tipos definidos:
 * - AuthInput: Credenciales de entrada
 * - SignInData: Datos del usuario autenticado
 * - AuthResult: Par de tokens de respuesta
 */

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt'
import { PasswordService } from './password.service';
import { TokenBlacklistService } from './token-blacklist.service';
import { TokenType } from '../../entities/auth/blacklisted-token.types';
import { UserRole } from '../../entities/users/usuario.types';

type AuthInput = { username: string; password: string };
type SignInData = { userId: number; username: string; role: UserRole };
type AuthResult = { refresh: string; access: string };

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private passwordService: PasswordService,
        private tokenBlacklistService: TokenBlacklistService,
        private configService: ConfigService,
    
    ){}

    async authenticate(input: AuthInput): Promise<AuthResult> {
        const user = await this.validateUser(input);

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        return this.signIn(user)
    }

    async validateUser(input: AuthInput): Promise<SignInData | null> {
        const user = await this.usersService.findUserByName(input.username);

        if (user && await this.passwordService.validatePassword(input.password, user.password)) {
            // Obtener información completa del usuario para incluir el rol
            const fullUser = await this.usersService.findById(user.userId);
            
            if (!fullUser.isActive) {
                return null; // Usuario inactivo
            }

            // Update last login timestamp
            try {
                await this.usersService.updateLastLogin(user.userId);
            } catch (error) {
                console.error('Failed to update last login:', error);
                // Don't fail authentication if we can't update last login
            }

            return {
                userId: user.userId,
                username: user.username,
                role: fullUser.role,
            };
        }
        return null;
    }

    async signIn(user: SignInData): Promise<AuthResult> {
        const tokenPayLoad = {
            sub: user.userId,
            username: user.username,
            role: user.role,
        };

        // Obtener tiempos de expiración desde variables de entorno
        const accessExpiration = this.configService.get<string>('JWT_ACCESS_EXPIRATION') || '15m';
        const refreshExpiration = this.configService.get<string>('JWT_REFRESH_EXPIRATION') || '7d';

        // Generar token de acceso (corta duración)
        const accessToken = await this.jwtService.signAsync(tokenPayLoad, {
            expiresIn: accessExpiration
        });

        // Generar token de refresco (larga duración)
        const refreshToken = await this.jwtService.signAsync(
            { ...tokenPayLoad, type: 'refresh' },
            { expiresIn: refreshExpiration }
        );

        return { 
            refresh: refreshToken,
            access: accessToken
        };
    }

    async refreshAccessToken(refreshToken: string): Promise<{ access: string }> {
        try {
            // Verificar y decodificar el refresh token
            const payload = await this.jwtService.verifyAsync(refreshToken);
            
            // Verificar que sea un token de refresco
            if (payload.type !== 'refresh') {
                throw new UnauthorizedException('Token inválido');
            }

            // Verificar si el token está en la blacklist
            const isBlacklisted = await this.tokenBlacklistService.isTokenBlacklisted(payload.sub, TokenType.REFRESH);
            if (isBlacklisted) {
                throw new UnauthorizedException('Token de refresco ha sido revocado');
            }

            // Verificar que el usuario aún existe y está activo
            const user = await this.usersService.findById(payload.sub);
            if (!user || !user.isActive) {
                throw new UnauthorizedException('Usuario no encontrado o inactivo');
            }

            // Obtener tiempo de expiración desde variables de entorno
            const accessExpiration = this.configService.get<string>('JWT_ACCESS_EXPIRATION') || '15m';

            // Generar nuevo token de acceso
            const newTokenPayload = {
                sub: user.userId,
                username: user.username,
                role: user.role,
            };

            const newAccessToken = await this.jwtService.signAsync(newTokenPayload, {
                expiresIn: accessExpiration
            });

            return { access: newAccessToken };

        } catch (error) {
            // Diferenciar entre token expirado y token inválido
            if (error.name === 'TokenExpiredError') {
                throw new UnauthorizedException('Token de refresco expirado');
            }
            if (error.name === 'JsonWebTokenError') {
                throw new UnauthorizedException('Token de refresco inválido');
            }
            throw error;
        }
    }

    async logout(refreshToken: string, userId: number): Promise<{ message: string }> {
        try {
            // Verificar que el token sea válido antes de agregarlo a la blacklist
            const payload = await this.jwtService.verifyAsync(refreshToken);
            
            // Verificar que sea un token de refresco
            if (payload.type !== 'refresh') {
                throw new UnauthorizedException('Token inválido');
            }

            // Verificar que el token pertenezca al usuario correcto
            if (payload.sub !== userId) {
                throw new UnauthorizedException('Token no pertenece al usuario');
            }

            // Verificar si ya está en la blacklist
            const isAlreadyBlacklisted = await this.tokenBlacklistService.isTokenBlacklisted(userId, TokenType.REFRESH);
            
            if (isAlreadyBlacklisted) {
                return { message: 'El token ya estaba en la blacklist. Sesión cerrada exitosamente' };
            }

            // Agregar el token a la blacklist
            await this.tokenBlacklistService.blacklistToken(
                TokenType.REFRESH,
                userId,
                new Date(payload.exp * 1000)
            );

            return { message: 'Sesión cerrada exitosamente' };

        } catch (error) {
            if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
                // Verificar si ya está en la blacklist
                const isAlreadyBlacklisted = await this.tokenBlacklistService.isTokenBlacklisted(userId, TokenType.REFRESH);
                
                if (isAlreadyBlacklisted) {
                    return { message: 'El token ya estaba en la blacklist. Sesión cerrada exitosamente' };
                }

                // Incluso si el token está expirado, lo agregamos a la blacklist por seguridad
                // Usar una fecha de expiración en el futuro para tokens expirados
                await this.tokenBlacklistService.blacklistToken(
                    TokenType.REFRESH,
                    userId,
                    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 días desde ahora
                );

                return { message: 'Sesión cerrada exitosamente' };
            }
            throw error;
        }
    }
}
