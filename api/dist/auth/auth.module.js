"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const auth_service_1 = require("./auth.service");
const users_module_1 = require("../users/users.module");
const database_module_1 = require("../database/database.module");
const jwt_1 = require("@nestjs/jwt");
const passport_1 = require("@nestjs/passport");
const passport_auth_controller_1 = require("./passport-auth.controller");
const local_strategy_1 = require("./strategies/local.strategy");
const jwt_strategy_1 = require("./strategies/jwt.strategy");
const password_service_1 = require("./password.service");
const token_blacklist_service_1 = require("./token-blacklist.service");
const blacklisted_token_providers_1 = require("./blacklisted-token.providers");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        providers: [
            ...blacklisted_token_providers_1.blacklistedTokenProviders,
            auth_service_1.AuthService,
            local_strategy_1.LocalStrategy,
            jwt_strategy_1.JwtStrategy,
            password_service_1.PasswordService,
            token_blacklist_service_1.TokenBlacklistService
        ],
        controllers: [passport_auth_controller_1.PassportAuthController],
        imports: [
            database_module_1.DatabaseModule,
            users_module_1.UsersModule,
            jwt_1.JwtModule.registerAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: async (configService) => ({
                    global: true,
                    secret: configService.get('JWT_SECRET'),
                }),
            }),
            passport_1.PassportModule
        ],
        exports: [token_blacklist_service_1.TokenBlacklistService],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map