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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PassportAuthController = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const passport_local_guard_1 = require("./guards/passport-local.guard");
const passport_jwt_guard_1 = require("./guards/passport-jwt.guard");
const logout_dto_1 = require("./dto/logout.dto");
const refresh_token_dto_1 = require("./dto/refresh-token.dto");
const users_service_1 = require("../users/users.service");
let PassportAuthController = class PassportAuthController {
    authService;
    usersService;
    constructor(authService, usersService) {
        this.authService = authService;
        this.usersService = usersService;
    }
    login(request) {
        return this.authService.signIn(request.user);
    }
    async refreshToken(body) {
        const result = await this.authService.refreshAccessToken(body.refresh);
        return result;
    }
    async logout(body, request) {
        const result = await this.authService.logout(body.refresh, request.user.userId);
        return {
            exito: true,
            mensaje: result.message
        };
    }
    async getUserProfile(request) {
        try {
            const userId = request.user.userId;
            const usuario = await this.usersService.getProfile(userId);
            return {
                exito: true,
                usuario
            };
        }
        catch (error) {
            return {
                exito: false,
                error: 'Error al obtener datos del usuario',
                detalle: error.message
            };
        }
    }
};
exports.PassportAuthController = PassportAuthController;
__decorate([
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)('login'),
    (0, common_1.UseGuards)(passport_local_guard_1.PassportLocalGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PassportAuthController.prototype, "login", null);
__decorate([
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)('refresh-access'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [refresh_token_dto_1.RefreshTokenDto]),
    __metadata("design:returntype", Promise)
], PassportAuthController.prototype, "refreshToken", null);
__decorate([
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, common_1.Post)('logout'),
    (0, common_1.UseGuards)(passport_jwt_guard_1.PassportJwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [logout_dto_1.LogoutDto, Object]),
    __metadata("design:returntype", Promise)
], PassportAuthController.prototype, "logout", null);
__decorate([
    (0, common_1.Get)('perfil'),
    (0, common_1.UseGuards)(passport_jwt_guard_1.PassportJwtAuthGuard),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PassportAuthController.prototype, "getUserProfile", null);
exports.PassportAuthController = PassportAuthController = __decorate([
    (0, common_1.Controller)('api/v1/auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        users_service_1.UsersService])
], PassportAuthController);
//# sourceMappingURL=passport-auth.controller.js.map