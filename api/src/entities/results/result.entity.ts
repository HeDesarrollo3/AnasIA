/**
 * Entidad Result para TypeORM
 * 
 * Representa la tabla 'Results' en la base de datos
 * 
 * Campos principales:
 * - resultId: Clave primaria autoincremental
 * - dateAndHour: Fecha y hora del resultado
 * - prediction: Predicción realizada
 * - confidencePercentage: Porcentaje de confianza (0-100)
 * - observations: Observaciones adicionales
 * - status: Estado del resultado (PENDING, CORRECTED, VERIFIED)
 * - patientId: ID del paciente
 * - userId: ID del usuario que registró el resultado
 * 
 * Relaciones:
 * - patient: Paciente al que pertenece el resultado
 * - user: Usuario que creó el resultado
 * - images: Imágenes asociadas al resultado
 * - correction: Corrección del resultado (si existe)
 * - traceabilities: Trazabilidades del resultado
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { ResultStatus } from './result.types';
import { DateTransformer } from '../../common/transformers/date.transformer';

@Entity('Results')
export class Result {
  @PrimaryGeneratedColumn()
  resultId: number;

  @CreateDateColumn({ transformer: DateTransformer })
  dateAndHour: Date;

  @Column({ length: 100 })
  prediction: string;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  confidencePercentage: number;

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

  @OneToMany('Image', 'result')
  images: any[];

  @OneToMany('CorrectedResult', 'result')
  corrections: any[];

  @OneToMany('Traceability', 'result')
  traceabilities: any[];
}
