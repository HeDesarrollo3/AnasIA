/**
 * Entidad CorrectedResult para TypeORM
 * 
 * Representa la tabla 'CorrectedResults' en la base de datos
 * 
 * Campos principales:
 * - correctedResultId: Clave primaria autoincremental
 * - correctedPrediction: Predicción corregida
 * - observations: Observaciones de la corrección
 * - correctedDate: Fecha y hora de la corrección
 * - resultId: ID del resultado corregido (permite múltiples correcciones)
 * - correctedBy: ID del usuario que realizó la corrección
 * 
 * Relaciones:
 * - result: Resultado que fue corregido
 * - user: Usuario que realizó la corrección
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PredictionClass } from '../results/result.types';

@Entity('CorrectedResults')
export class CorrectedResult {
  @PrimaryGeneratedColumn()
  correctedResultId: number;

  @Column({
    type: 'varchar',
    length: 20,
  })
  correctedPrediction: PredictionClass;

  @Column({ type: 'text', nullable: true })
  observations?: string;

  @CreateDateColumn()
  correctedDate: Date;

  @Column()
  resultId: number;

  @Column()
  correctedBy: number;

  // Relaciones
  @ManyToOne('Result', 'corrections', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'resultId' })
  result: any;

  @ManyToOne('User', { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'correctedBy' })
  user: any;
}
