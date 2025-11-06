/**
 * Entidad CorrectedResult para TypeORM
 * 
 * Representa la tabla 'CorrectedResults' en la base de datos
 * 
 * IMPORTANTE: Cambio arquitectónico
 * - Ahora la corrección se relaciona con UNA PREDICCIÓN específica (no con Result completo)
 * - Esto permite corregir imágenes individuales dentro de un resultado
 * 
 * Campos principales:
 * - correctedResultId: Clave primaria autoincremental
 * - correctedPrediction: Predicción corregida (enum PredictionClass)
 * - observations: Observaciones de la corrección
 * - correctedDate: Fecha y hora de la corrección
 * - predictionId: ID de la predicción que fue corregida
 * - correctedBy: ID del usuario que realizó la corrección
 * 
 * Relaciones:
 * - prediction: Predicción que fue corregida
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
    length: 50,
    enum: PredictionClass,
  })
  correctedPrediction: PredictionClass;

  @Column({ type: 'text', nullable: true })
  observations?: string;

  @CreateDateColumn()
  correctedDate: Date;

  @Column()
  predictionId: number;

  @Column()
  correctedBy: number;

  // Relaciones
  @ManyToOne('Prediction', 'corrections', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'predictionId' })
  prediction: any;

  @ManyToOne('User', { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'correctedBy' })
  user: any;
}
