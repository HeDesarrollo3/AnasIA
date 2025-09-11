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
import { BlacklistedToken } from './entities/blacklisted-token.entity';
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
    token: string,
    tokenType: 'access' | 'refresh',
    userId: number,
    reason?: string,
  ): Promise<{ isAlreadyBlacklisted: boolean }> {
    // Primero verificar si el token ya está en la blacklist usando count (más eficiente)
    const existingCount = await this.blacklistedTokenRepository.count({
      where: { token }
    });

    if (existingCount > 0) {
      // El token ya está en la blacklist, no es necesario agregarlo de nuevo
      return { isAlreadyBlacklisted: true };
    }

    try {
      // Decodificar el token para obtener la fecha de expiración
      const decoded = this.jwtService.decode(token) as any;
      const expiresAt = new Date(decoded.exp * 1000);

      const blacklistedToken = this.blacklistedTokenRepository.create({
        token,
        token_type: tokenType,
        user_id: userId,
        expires_at: expiresAt,
        reason,
      });

      await this.blacklistedTokenRepository.save(blacklistedToken);
      return { isAlreadyBlacklisted: false };
    } catch (error) {
      // Si hay error al decodificar, aún agregamos el token con una fecha futura
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 días por defecto

      const blacklistedToken = this.blacklistedTokenRepository.create({
        token,
        token_type: tokenType,
        user_id: userId,
        expires_at: expiresAt,
        reason,
      });

      await this.blacklistedTokenRepository.save(blacklistedToken);
      return { isAlreadyBlacklisted: false };
    }
  }

  /**
   * Verifica si un token está en la blacklist
   */
  async isTokenBlacklisted(token: string): Promise<boolean> {
    const count = await this.blacklistedTokenRepository.count({
      where: { token }
    });

    return count > 0;
  }

  /**
   * Limpia tokens expirados de la blacklist
   */
  async cleanupExpiredTokens(): Promise<void> {
    await this.blacklistedTokenRepository.delete({
      expires_at: LessThan(new Date()),
    });
  }
}
