/**
 * DTO para el detalle de una predicción individual
 * 
 * Retorna la información completa de una predicción:
 * - predictionId: ID de la predicción
 * - prediction: Clase predicha
 * - confidencePercentage: Confianza de la predicción
 * - imagePath: Ruta de la imagen analizada
 * - dilution: Dilución de la muestra
 */

import { Exclude, Expose } from 'class-transformer';
import { Dilution } from '../../entities/predictions/prediction.types';

@Exclude()
export class PredictionDetailDto {
  @Expose()
  predictionId: number;

  @Expose()
  prediction: string;

  @Expose()
  confidencePercentage: number;

  @Expose()
  imagePath: string;

  @Expose()
  dilution: Dilution;
}
