/**
 * Controlador de autenticación con Passport.js
 * 
 * Maneja todos los endpoints relacionados con autenticación
 * Ruta base: /api/v1/auth
 * 
 * Endpoints disponibles:
 * 
 * POST /login
 * - Autenticación con username/password
 * - Protegido por PassportLocalGuard
 * - Retorna: { access: string, refresh: string }
 * 
 * POST /refresh-access
 * - Renovación de token de acceso usando refresh token
 * - Body: { refresh: string }
 * - Retorna: { access: string }
 * 
 * POST /logout
 * - Cierre de sesión seguro con invalidación de refresh token
 * - Protegido por PassportJwtAuthGuard
 * - Body: { refresh: string }
 * - Retorna: { exito: true, mensaje: string }
 * 
 * GET /perfil
 * - Obtiene perfil del usuario autenticado
 * - Protegido por PassportJwtAuthGuard
 * - Retorna: { exito: true, usuario: PerfilUsuario }
 * 
 * Formato de respuesta compatible con Django REST Framework
 */

import { Body, Controller, Get, HttpCode, HttpStatus, Post, Request, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PassportLocalGuard } from './guards/passport-local.guard';
import { PassportJwtAuthGuard } from './guards/passport-jwt.guard';
import { LogoutDto } from '../DTOs/auth/logout.dto';
import { RefreshTokenDto } from '../DTOs/auth/refresh-token.dto';
import { UsersService } from '../users/users.service';
//import { AuthGuard } from './guards/auth.guard';

@Controller('api/v1/auth')
export class PassportAuthController {
    constructor(
        private authService: AuthService,
        private usersService: UsersService
    ) {}

    @HttpCode(HttpStatus.OK)
    @Post('login')
    @UseGuards(PassportLocalGuard)
    login (@Request() request) {
        return this.authService.signIn(request.user);
    }

    @HttpCode(HttpStatus.OK)
    @Post('refresh-access')
    async refreshToken(@Body() body: RefreshTokenDto) {
        const result = await this.authService.refreshAccessToken(body.refresh);
        return result;
    }

    @HttpCode(HttpStatus.OK)
    @Post('logout')
    @UseGuards(PassportJwtAuthGuard)
    async logout(@Body() body: LogoutDto, @Request() request) {
        const result = await this.authService.logout(body.refresh, request.user.userId);
        return {
            exito: true,
            mensaje: result.message
        };
    }

    //esta ruta está protegida por el guard AuthGuard
    //@UseGuards(AuthGuard)
    @Get('perfil')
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