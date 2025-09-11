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
 * Tipos definidos:
 * - AuthInput: Credenciales de entrada
 * - SignInData: Datos del usuario autenticado
 * - AuthResult: Par de tokens de respuesta
 */

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt'
import { PasswordService } from './password.service';
import { TokenBlacklistService } from './token-blacklist.service';

type AuthInput = { username: string; password: string };
type SignInData = { userId: number; username: string };
type AuthResult = { refresh: string; access: string };

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private passwordService: PasswordService,
        private tokenBlacklistService: TokenBlacklistService,
    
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
            };
        }
        return null;
    }

    async signIn(user: SignInData): Promise<AuthResult> {
        const tokenPayLoad = {
            sub: user.userId,
            username: user.username,
        };

        // Generar token de acceso (corta duración)
        const accessToken = await this.jwtService.signAsync(tokenPayLoad, {
            expiresIn: '15m' // Token de acceso expira en 15 minutos
        });

        // Generar token de refresco (larga duración)
        const refreshToken = await this.jwtService.signAsync(
            { ...tokenPayLoad, type: 'refresh' },
            { expiresIn: '7d' } // Token de refresco expira en 7 días
        );

        return { 
            refresh: refreshToken,
            access: accessToken
        };
    }

    async refreshAccessToken(refreshToken: string): Promise<{ access: string }> {
        try {
            // Verificar si el token está en la blacklist
            const isBlacklisted = await this.tokenBlacklistService.isTokenBlacklisted(refreshToken);
            if (isBlacklisted) {
                throw new UnauthorizedException('Token de refresco ha sido revocado');
            }

            // Verificar y decodificar el refresh token
            const payload = await this.jwtService.verifyAsync(refreshToken);
            
            // Verificar que sea un token de refresco
            if (payload.type !== 'refresh') {
                throw new UnauthorizedException('Token inválido');
            }

            // Verificar que el usuario aún existe y está activo
            const user = await this.usersService.findById(payload.sub);
            if (!user || !user.is_active) {
                throw new UnauthorizedException('Usuario no encontrado o inactivo');
            }

            // Generar nuevo token de acceso
            const newTokenPayload = {
                sub: user.id,
                username: user.username,
            };

            const newAccessToken = await this.jwtService.signAsync(newTokenPayload, {
                expiresIn: '15m'
            });

            return { access: newAccessToken };

        } catch (error) {
            if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
                throw new UnauthorizedException('Token de refresco inválido o expirado');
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

            // Agregar el token a la blacklist
            const result = await this.tokenBlacklistService.blacklistToken(
                refreshToken,
                'refresh',
                userId,
                'Logout voluntario'
            );

            if (result.isAlreadyBlacklisted) {
                return { message: 'El token ya estaba en la blacklist. Sesión cerrada exitosamente' };
            }

            return { message: 'Sesión cerrada exitosamente' };

        } catch (error) {
            if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
                // Incluso si el token está expirado, lo agregamos a la blacklist por seguridad
                const result = await this.tokenBlacklistService.blacklistToken(
                    refreshToken,
                    'refresh',
                    userId,
                    'Logout con token expirado'
                );

                if (result.isAlreadyBlacklisted) {
                    return { message: 'El token ya estaba en la blacklist. Sesión cerrada exitosamente' };
                }

                return { message: 'Sesión cerrada exitosamente' };
            }
            throw error;
        }
    }
}
