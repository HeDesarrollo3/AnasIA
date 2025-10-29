/**
 * Entidad Traceability para TypeORM
 * 
 * Representa la tabla 'Traceabilities' en la base de datos
 * 
 * Campos principales:
 * - traceabilityId: Clave primaria autoincremental
 * - dateAndHour: Fecha y hora de la actividad
 * - activityType: Tipo de actividad realizada (CREATE, UPDATE, DELETE)
 * - entityType: Tipo de entidad afectada (USER, PATIENT, RESULT, CORRECTION)
 * - entityId: ID de la entidad afectada
 * - userId: ID del usuario que realizó la actividad
 * - fieldChanged: Campo que fue modificado (opcional)
 * - previousValue: Valor anterior del campo (opcional)
 * - newValue: Nuevo valor del campo (opcional)
 * 
 * Relaciones:
 * - user: Usuario que realizó la actividad
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ActivityType, EntityType } from './traceability.types';

@Entity('Traceabilities')
export class Traceability {
  @PrimaryGeneratedColumn()
  traceabilityId: number;

  @CreateDateColumn()
  dateAndHour: Date;

  @Column({
    type: 'varchar',
    length: 50,
  })
  activityType: ActivityType;

  @Column({
    type: 'varchar',
    length: 20,
  })
  entityType: EntityType;

  @Column()
  entityId: number;

  @Column()
  userId: number;

  @Column({ length: 50, nullable: true })
  fieldChanged?: string;

  @Column({ type: 'text', nullable: true })
  previousValue?: string;

  @Column({ type: 'text', nullable: true })
  newValue?: string;

  // Relaciones
  @ManyToOne('User', 'traceabilities', { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'userId' })
  user: any;
}
