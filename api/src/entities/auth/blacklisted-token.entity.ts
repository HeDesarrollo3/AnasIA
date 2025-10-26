/**
 * Entidad BlacklistedToken para TypeORM
 * 
 * Representa la tabla 'BlacklistedTokens' para tokens revocados
 * 
 * Funcionalidad:
 * - Almacena tokens JWT invalidados para logout seguro
 * - Previene reutilización de tokens revocados
 * - Facilita limpieza automática de tokens expirados
 * 
 * Campos:
 * - tokenId: Clave primaria autoincremental
 * - tokenType: Tipo de token (ACCESS o REFRESH)
 * - expiresAt: Fecha de expiración del token original
 * - blacklistedAt: Timestamp de cuando se agregó a blacklist
 * - userId: ID del usuario propietario del token
 * 
 * Relaciones:
 * - user: Usuario al que pertenece el token
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { TokenType } from './blacklisted-token.types';

@Entity('BlacklistedTokens')
export class BlacklistedToken {
  @PrimaryGeneratedColumn()
  tokenId: number;

  @Column({
    type: 'varchar',
    length: 10,
  })
  tokenType: TokenType;

  @Column()
  expiresAt: Date;

  @CreateDateColumn()
  blacklistedAt: Date;

  @Column()
  userId: number;

  // Relaciones
  @ManyToOne('User', 'blacklistedTokens', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: any;
}
