/**
 * Controlador de autenticación con Passport.js
 * 
 * Maneja todos los endpoints relacionados con autenticación
 * Ruta base: /api/v1/auth
 * 
 * Endpoints disponibles:
 * 
 * POST /api/v1/auth/login
 * - Autenticación con username/password
 * - Protegido por PassportLocalGuard
 * - Body: { username: string, password: string }
 * - Retorna: { access: string, refresh: string }
 * 
 * POST /api/v1/auth/refresh-access
 * - Renovación de token de acceso usando refresh token
 * - Body: { refresh: string }
 * - Retorna: { access: string }
 * 
 * POST /api/v1/auth/logout
 * - Cierre de sesión seguro con invalidación de refresh token
 * - Protegido por PassportJwtAuthGuard
 * - Body: { refresh: string }
 * - Retorna: { exito: true, mensaje: string }
 * 
 * GET /api/v1/auth/perfil
 * - Obtiene perfil del usuario autenticado
 * - Protegido por PassportJwtAuthGuard
 * - Retorna: { exito: true, usuario: PerfilUsuario }
 * 
 * Rutas centralizadas en auth.routes.ts
 * Formato de respuesta compatible con Django REST Framework
 */

import { Body, Controller, Get, HttpCode, HttpStatus, Post, Request, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PassportLocalGuard } from './guards/passport-local.guard';
import { PassportJwtAuthGuard } from './guards/passport-jwt.guard';
import { LogoutDto } from '../../DTOs/auth/logout.dto';
import { RefreshTokenDto } from '../../DTOs/auth/refresh-token.dto';
import { UsersService } from '../users/users.service';
import { AUTH_ROUTES } from './auth.routes';

@Controller(AUTH_ROUTES.BASE)
export class PassportAuthController {
    constructor(
        private authService: AuthService,
        private usersService: UsersService
    ) {}

    /**
     * POST /api/v1/auth/login
     * Autenticación con username/password
     */
    @HttpCode(HttpStatus.OK)
    @Post(AUTH_ROUTES.LOGIN)
    @UseGuards(PassportLocalGuard)
    login (@Request() request) {
        return this.authService.signIn(request.user);
    }

    /**
     * POST /api/v1/auth/refresh-access
     * Renovación de token de acceso
     */
    @HttpCode(HttpStatus.OK)
    @Post(AUTH_ROUTES.REFRESH_TOKEN)
    async refreshToken(@Body() body: RefreshTokenDto) {
        const result = await this.authService.refreshAccessToken(body.refresh);
        return result;
    }

    /**
     * POST /api/v1/auth/logout
     * Cierre de sesión con invalidación de refresh token
     */
    @HttpCode(HttpStatus.OK)
    @Post(AUTH_ROUTES.LOGOUT)
    @UseGuards(PassportJwtAuthGuard)
    async logout(@Body() body: LogoutDto, @Request() request) {
        const result = await this.authService.logout(body.refresh, request.user.userId);
        return {
            exito: true,
            mensaje: result.message
        };
    }

    /**
     * GET /api/v1/auth/perfil
     * Obtiene perfil del usuario autenticado
     */
    @Get(AUTH_ROUTES.PROFILE)
    @UseGuards(PassportJwtAuthGuard)
    async getUserProfile(@Request() request) {
        try {
            const userId = request.user.userId;
            const usuario = await this.usersService.getProfile(userId);
            
            return {
                exito: true,
                usuario
            };
        } catch (error) {
            return {
                exito: false,
                error: 'Error al obtener datos del usuario',
                detalle: error.message
            };
        }
    }
}