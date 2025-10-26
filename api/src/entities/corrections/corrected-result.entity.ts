/**
 * Entidad correctedResult para TypeORM
 * 
 * Representa la tabla 'correctedResults' en la base de datos
 * 
 * Campos principales:
 * - correctedResultId: Clave primaria autoincremental
 * - correctedPrediction: Predicción corregida
 * - observations: Observaciones de la corrección
 * - correctedDate: Fecha y hora de la corrección
 * - resultId: ID del resultado corregido (único)
 * 
 * Relaciones:
 * - result: Resultado que fue corregido (relación uno a uno)
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';

@Entity('CorrectedResults')
export class CorrectedResult {
  @PrimaryGeneratedColumn()
  correctedResultId: number;

  @Column({ length: 10 })
  correctedPrediction: string;

  @Column({ type: 'text', nullable: true })
  observations?: string;

  @CreateDateColumn()
  correctedDate: Date;

  @Column({ unique: true })
  resultId: number;

  // Relaciones
  @OneToOne('Result', 'corrected', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'resultId' })
  result: any;
}
