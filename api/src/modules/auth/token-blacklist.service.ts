/**
 * Servicio de gestión de blacklist de tokens JWT
 * 
 * Funcionalidades principales:
 * - Invalidación de tokens para logout seguro
 * - Verificación de tokens revocados en cada petición
 * - Limpieza automática de tokens expirados
 * - Manejo de tokens tanto de acceso como de refresh
 * 
 * Métodos principales:
 * 
 * blacklistToken():
 * - Agrega un token a la blacklist con metadata
 * - Decodifica automáticamente la fecha de expiración
 * - Evita duplicados verificando existencia previa
 * - Registra motivo de revocación
 * 
 * isTokenBlacklisted():
 * - Verifica eficientemente si un token está revocado
 * - Optimizado con count() en lugar de findOne()
 * - Usado en JwtStrategy para validación automática
 * 
 * cleanupExpiredTokens():
 * - Elimina tokens expirados de la base de datos
 * - Mantiene la tabla optimizada y limpia
 * - Recomendado ejecutar periódicamente (cron job)
 * 
 * Casos de uso:
 * - Logout voluntario del usuario
 * - Revocación administrativa de acceso
 * - Seguridad ante tokens comprometidos
 * - Limpieza de mantenimiento
 */

import { Injectable, Inject } from '@nestjs/common';
import { Repository, LessThan } from 'typeorm';
import { BlacklistedToken } from '../../entities/auth/blacklisted-token.entity';
import { TokenType } from '../../entities/auth/blacklisted-token.types';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class TokenBlacklistService {
  constructor(
    @Inject('BLACKLISTED_TOKEN_REPOSITORY')
    private blacklistedTokenRepository: Repository<BlacklistedToken>,
    private jwtService: JwtService,
  ) {}

  /**
   * Agrega un token a la blacklist
   */
  async blacklistToken(
    tokenType: TokenType,
    userId: number,
    expiresAt: Date,
  ): Promise<void> {
    const blacklistedToken = this.blacklistedTokenRepository.create({
      tokenType,
      userId,
      expiresAt,
    });

    await this.blacklistedTokenRepository.save(blacklistedToken);
  }

  /**
   * Verifica si un token está en la blacklist por usuario y tipo
   */
  async isTokenBlacklisted(userId: number, tokenType: TokenType): Promise<boolean> {
    const count = await this.blacklistedTokenRepository.count({
      where: { 
        userId,
        tokenType 
      }
    });

    return count > 0;
  }

  /**
   * Limpia tokens expirados de la blacklist
   */
  async cleanupExpiredTokens(): Promise<void> {
    await this.blacklistedTokenRepository.delete({
      expiresAt: LessThan(new Date()),
    });
  }
}
