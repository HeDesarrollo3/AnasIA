/**
 * Módulo de autenticación y autorización
 * 
 * Funcionalidades principales:
 * - Configuración completa de JWT (JSON Web Tokens)
 * - Integración con Passport.js para estrategias de autenticación
 * - Gestión de blacklist de tokens para logout seguro
 * - Controladores para endpoints de autenticación
 * 
 * Servicios incluidos:
 * - AuthService: Lógica principal de autenticación
 * - PasswordService: Manejo seguro de contraseñas
 * - TokenBlacklistService: Gestión de tokens revocados
 * 
 * Estrategias de Passport:
 * - LocalStrategy: Autenticación con username/password
 * - JwtStrategy: Validación de tokens JWT en rutas protegidas
 * 
 * Configuración JWT:
 * - Secret configurable desde variables de entorno (JWT_SECRET)
 * - Tiempos de expiración configurables:
 *   · JWT_ACCESS_EXPIRATION: Token de acceso (default: 15m)
 *   · JWT_REFRESH_EXPIRATION: Token de refresh (default: 7d)
 * 
 * Exportaciones:
 * - TokenBlacklistService: Para uso en otros módulos
 */

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { UsersModule } from '../users/users.module';
import { DatabaseModule } from '../database/database.module';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { PassportAuthController } from './passport-auth.controller';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { PasswordService } from './password.service';
import { TokenBlacklistService } from './token-blacklist.service';
import { blacklistedTokenProviders } from './blacklisted-token.providers';

@Module({
  providers: [
    ...blacklistedTokenProviders,
    AuthService, 
    LocalStrategy, 
    JwtStrategy, 
    PasswordService, 
    TokenBlacklistService
  ],
  controllers: [PassportAuthController],
  imports: [
    DatabaseModule,
    UsersModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        global: true,
        secret: configService.get<string>('JWT_SECRET'),
      }),
    }),
    PassportModule
  ],
  exports: [TokenBlacklistService],
})
export class AuthModule {}
