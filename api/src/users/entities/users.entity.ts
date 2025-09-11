/**
 * Entidad Usuario para TypeORM
 * 
 * Representa la tabla 'usuarios' en la base de datos
 * 
 * Campos principales:
 * - id: Clave primaria autoincremental
 * - username: Nombre de usuario único con índice
 * - password: Contraseña hasheada
 * - first_name, middle_name, last_name, second_last_name: Nombres completos
 * - email: Correo único
 * - phone_prefix, phone: Información telefónica
 * - document_type, document_number: Identificación oficial
 * - role: Rol del usuario (admin, estandar, moderador)
 * - is_active: Estado activo/inactivo
 * - date_joined: Fecha de registro automática
 * - last_login: Timestamp de último acceso
 * 
 * Índices:
 * - username: Para búsquedas rápidas en login
 * - document_number: Para validaciones de unicidad
 * 
 * Métodos auxiliares:
 * - toString(): Representación legible del usuario
 * - getFullName(): Concatena nombres y apellidos completos
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { DocumentType, UserRole } from '../usuario.types';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 150 })
  @Index()
  username: string;

  @Column()
  password: string;

  @Column({ length: 150 })
  first_name: string;

  @Column({ length: 15, nullable: true })
  middle_name?: string;

  @Column({ length: 150 })
  last_name: string;

  @Column({ length: 15, nullable: true })
  second_last_name?: string;

  @Column({ unique: true, length: 254 })
  email: string;

  @Column({ length: 5 })
  phone_prefix: string;

  @Column({ length: 15 })
  phone: string;

  @Column({
    type: 'varchar',
    length: 30,
  })
  document_type: DocumentType;

  @Column({ unique: true, length: 30 })
  @Index()
  document_number: string;

  @Column({
    type: 'varchar',
    length: 10,
    default: UserRole.ESTANDAR,
  })
  role: UserRole;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn()
  date_joined: Date;

  @UpdateDateColumn()
  last_login?: Date;

  toString(): string {
    return `${this.first_name} ${this.last_name} - ${this.username}`;
  }

  getFullName(): string {
    const names = [this.first_name, this.middle_name].filter(Boolean);
    const lastNames = [this.last_name, this.second_last_name].filter(Boolean);
    return `${names.join(' ')} ${lastNames.join(' ')}`.trim();
  }
}