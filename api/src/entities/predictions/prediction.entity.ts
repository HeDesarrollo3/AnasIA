/**
 * Entidad Prediction para TypeORM
 * 
 * Representa la tabla 'Predictions' en la base de datos
 * 
 * Campos principales:
 * - predictionId: Clave primaria autoincremental
 * - prediction: Predicción realizada para esta imagen específica
 * - confidencePercentage: Porcentaje de confianza (0-100)
 * - imagePath: Ruta del archivo de imagen analizada
 * - dilution: Dilución de la muestra (1:5, 1:10, 1:15, 1:20)
 * - resultId: ID del resultado asociado
 * 
 * Relaciones:
 * - result: Resultado al que pertenece la predicción (Many-to-One)
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Dilution } from './prediction.types';

@Entity('Predictions')
export class Prediction {
  @PrimaryGeneratedColumn()
  predictionId: number;

  @Column({
    type: 'varchar',
    length: 100,
  })
  prediction: string;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  confidencePercentage: number;

  @Column({ length: 500 })
  imagePath: string;

  @Column({
    type: 'varchar',
    length: 2,
  })
  dilution: Dilution;

  @Column()
  resultId: number;

  // Relaciones
  @ManyToOne('Result', 'predictions', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'resultId' })
  result: any;
}
