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

/**
 * Entidad Usuario para TypeORM
 * 
 * Representa la tabla 'Users' en la base de datos
 * 
 * Campos principales:
 * - userId: Clave primaria autoincremental
 * - username: Nombre de usuario único
 * - password: Contraseña hasheada
 * - fullName: Nombre completo del usuario
 * - email: Correo único
 * - position: Cargo o posición (obligatorio)
 * - professionalCard: Tarjeta profesional (obligatorio)
 * - role: Rol del usuario (ADMIN, ESTANDAR)
 * - isActive: Estado activo/inactivo
 * - dateJoined: Fecha de registro automática
 * - lastLogin: Timestamp de último acceso (OPCIONAL - único campo nullable)
 * 
 * Relaciones:
 * - results: Resultados creados por el usuario
 * - traceabilities: Trazabilidades registradas por el usuario
 * - blacklistedTokens: Tokens revocados del usuario
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
  OneToMany,
} from 'typeorm';
import { UserRole } from './usuario.types';
import { DateTransformer } from '../../common/transformers/date.transformer';

@Entity('Users')
export class User {
  @PrimaryGeneratedColumn()
  userId: number;

  @Column({ unique: true, length: 50 })
  @Index()
  username: string;

  @Column({ length: 255 })
  password: string;

  @Column({ length: 100 })
  fullName: string;

  @Column({ unique: true, length: 50 })
  email: string;

  @Column({ length: 100 })
  position: string;

  @Column({ length: 50 })
  professionalCard: string;

  @Column({
    type: 'varchar',
    length: 10,
    default: UserRole.ESTANDAR,
  })
  role: UserRole;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ transformer: DateTransformer })
  dateJoined: Date;

  @Column({ nullable: true, transformer: DateTransformer })
  lastLogin?: Date;

  // Relaciones
  @OneToMany('Result', 'user')
  results: any[];

  @OneToMany('Traceability', 'user')
  traceabilities: any[];

  @OneToMany('BlacklistedToken', 'user')
  blacklistedTokens: any[];
}
