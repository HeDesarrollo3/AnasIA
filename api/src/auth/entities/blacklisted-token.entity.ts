/**
 * Entidad BlacklistedToken para TypeORM
 * 
 * Representa la tabla 'blacklisted_tokens' para tokens revocados
 * 
 * Funcionalidad:
 * - Almacena tokens JWT invalidados para logout seguro
 * - Previene reutilización de tokens revocados
 * - Facilita limpieza automática de tokens expirados
 * 
 * Campos:
 * - id: Clave primaria autoincremental
 * - token: JWT completo con índice único para búsquedas rápidas
 * - token_type: Tipo de token ('access' o 'refresh')
 * - user_id: ID del usuario propietario del token
 * - expires_at: Fecha de expiración del token original
 * - blacklisted_at: Timestamp de cuando se agregó a blacklist
 * - reason: Motivo de revocación (logout, seguridad, etc.)
 * 
 * Índices:
 * - token: Único para evitar duplicados y búsquedas rápidas
 * 
 * Uso típico:
 * - Logout: Agregar refresh token a blacklist
 * - Validación: Verificar si token está revocado
 * - Mantenimiento: Limpiar tokens expirados periódicamente
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('blacklisted_tokens')
export class BlacklistedToken {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 1000 })
  @Index({ unique: true })
  token: string;

  @Column({ type: 'varchar', length: 10 })
  token_type: 'access' | 'refresh';

  @Column()
  user_id: number;

  @Column()
  expires_at: Date;

  @CreateDateColumn()
  blacklisted_at: Date;

  @Column({ length: 100, nullable: true })
  reason?: string;
}
