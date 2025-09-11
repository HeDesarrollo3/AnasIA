"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("../users/users.service");
const jwt_1 = require("@nestjs/jwt");
const password_service_1 = require("./password.service");
const token_blacklist_service_1 = require("./token-blacklist.service");
let AuthService = class AuthService {
    usersService;
    jwtService;
    passwordService;
    tokenBlacklistService;
    constructor(usersService, jwtService, passwordService, tokenBlacklistService) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.passwordService = passwordService;
        this.tokenBlacklistService = tokenBlacklistService;
    }
    async authenticate(input) {
        const user = await this.validateUser(input);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        return this.signIn(user);
    }
    async validateUser(input) {
        const user = await this.usersService.findUserByName(input.username);
        if (user && await this.passwordService.validatePassword(input.password, user.password)) {
            try {
                await this.usersService.updateLastLogin(user.userId);
            }
            catch (error) {
                console.error('Failed to update last login:', error);
            }
            return {
                userId: user.userId,
                username: user.username,
            };
        }
        return null;
    }
    async signIn(user) {
        const tokenPayLoad = {
            sub: user.userId,
            username: user.username,
        };
        const accessToken = await this.jwtService.signAsync(tokenPayLoad, {
            expiresIn: '15m'
        });
        const refreshToken = await this.jwtService.signAsync({ ...tokenPayLoad, type: 'refresh' }, { expiresIn: '7d' });
        return {
            refresh: refreshToken,
            access: accessToken
        };
    }
    async refreshAccessToken(refreshToken) {
        try {
            const isBlacklisted = await this.tokenBlacklistService.isTokenBlacklisted(refreshToken);
            if (isBlacklisted) {
                throw new common_1.UnauthorizedException('Token de refresco ha sido revocado');
            }
            const payload = await this.jwtService.verifyAsync(refreshToken);
            if (payload.type !== 'refresh') {
                throw new common_1.UnauthorizedException('Token inválido');
            }
            const user = await this.usersService.findById(payload.sub);
            if (!user || !user.is_active) {
                throw new common_1.UnauthorizedException('Usuario no encontrado o inactivo');
            }
            const newTokenPayload = {
                sub: user.id,
                username: user.username,
            };
            const newAccessToken = await this.jwtService.signAsync(newTokenPayload, {
                expiresIn: '15m'
            });
            return { access: newAccessToken };
        }
        catch (error) {
            if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
                throw new common_1.UnauthorizedException('Token de refresco inválido o expirado');
            }
            throw error;
        }
    }
    async logout(refreshToken, userId) {
        try {
            const payload = await this.jwtService.verifyAsync(refreshToken);
            if (payload.type !== 'refresh') {
                throw new common_1.UnauthorizedException('Token inválido');
            }
            if (payload.sub !== userId) {
                throw new common_1.UnauthorizedException('Token no pertenece al usuario');
            }
            const result = await this.tokenBlacklistService.blacklistToken(refreshToken, 'refresh', userId, 'Logout voluntario');
            if (result.isAlreadyBlacklisted) {
                return { message: 'El token ya estaba en la blacklist. Sesión cerrada exitosamente' };
            }
            return { message: 'Sesión cerrada exitosamente' };
        }
        catch (error) {
            if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
                const result = await this.tokenBlacklistService.blacklistToken(refreshToken, 'refresh', userId, 'Logout con token expirado');
                if (result.isAlreadyBlacklisted) {
                    return { message: 'El token ya estaba en la blacklist. Sesión cerrada exitosamente' };
                }
                return { message: 'Sesión cerrada exitosamente' };
            }
            throw error;
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        password_service_1.PasswordService,
        token_blacklist_service_1.TokenBlacklistService])
], AuthService);
//# sourceMappingURL=auth.service.js.map