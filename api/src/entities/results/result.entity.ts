/**
 * Entidad Result para TypeORM
 * 
 * Representa la tabla 'Results' en la base de datos
 * 
 * Campos principales:
 * - resultId: Clave primaria autoincremental
 * - dateAndHour: Fecha y hora del resultado
 * - observations: Observaciones generales del análisis completo
 * - status: Estado del resultado (PENDING, CORRECTED, VERIFIED)
 * - patientId: ID del paciente
 * - userId: ID del usuario que registró el resultado
 * 
 * Relaciones:
 * - patient: Paciente al que pertenece el resultado
 * - user: Usuario que creó el resultado
 * - predictions: Predicciones individuales de cada imagen analizada
 * - corrections: Correcciones del resultado (si existen)
 * - traceabilities: Trazabilidades del resultado
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ResultStatus } from './result.types';

@Entity('Results')
export class Result {
  @PrimaryGeneratedColumn()
  resultId: number;

  @CreateDateColumn()
  dateAndHour: Date;

  @Column({ type: 'text', nullable: true })
  observations?: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: ResultStatus.PENDING,
  })
  status: ResultStatus;

  @Column()
  patientId: number;

  @Column()
  userId: number;

  // Relaciones
  @ManyToOne('Patient', 'results', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient: any;

  @ManyToOne('User', 'results', { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'userId' })
  user: any;

  @OneToMany('Prediction', 'result')
  predictions: any[];

  @OneToMany('CorrectedResult', 'result')
  corrections: any[];

  @OneToMany('Traceability', 'result')
  traceabilities: any[];
}
