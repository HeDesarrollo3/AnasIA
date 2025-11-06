/**
 * Entidad Prediction para TypeORM
 * 
 * Representa la tabla 'Predictions' en la base de datos
 * 
 * Campos principales:
 * - predictionId: Clave primaria autoincremental
 * - prediction: Predicción realizada para esta imagen específica (enum PredictionClass)
 * - confidencePercentage: Porcentaje de confianza (0-100)
 * - imagePath: Ruta del archivo de imagen analizada
 * - dilution: Dilución de la muestra (1:80, 1:160, 1:320, 1:640, 1:1280, 1:2560)
 * - resultId: ID del resultado asociado
 * 
 * Relaciones:
 * - result: Resultado al que pertenece la predicción (Many-to-One)
 * - corrections: Correcciones de esta predicción específica (One-to-Many)
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Dilution } from './prediction.types';
import { PredictionClass } from '../results/result.types';

@Entity('Predictions')
export class Prediction {
  @PrimaryGeneratedColumn()
  predictionId: number;

  @Column({
    type: 'varchar',
    length: 50,
    enum: PredictionClass,
  })
  prediction: PredictionClass;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  confidencePercentage: number;

  @Column({ length: 500 })
  imagePath: string;

  @Column({
    type: 'varchar',
    length: 4,
  })
  dilution: Dilution;

  @Column()
  resultId: number;

  // Relaciones
  @ManyToOne('Result', 'predictions', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'resultId' })
  result: any;

  @OneToMany('CorrectedResult', 'prediction')
  corrections: any[];
}
