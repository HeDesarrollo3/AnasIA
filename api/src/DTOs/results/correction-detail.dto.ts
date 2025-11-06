/**
 * DTO para mostrar el detalle de una corrección
 * 
 * Incluye todos los datos de la corrección con información del usuario que corrigió
 * 
 * Campos incluidos:
 * - correctedResultId: ID de la corrección
 * - predictionId: ID de la predicción que fue corregida
 * - correctedPrediction: Predicción corregida (enum PredictionClass)
 * - observations: Observaciones de la corrección
 * - correctedDate: Fecha y hora de la corrección
 * - correctedBy: Información básica del usuario que corrigió
 */

import { PredictionClass } from '../../entities/results/result.types';

export interface CorrectedByDto {
  userId: number;
  username: string;
  fullName: string;
  position: string;
}

export interface CorrectionDetailDto {
  correctedResultId: number;
  predictionId: number;
  correctedPrediction: PredictionClass;
  observations?: string;
  correctedDate: Date;
  correctedBy: CorrectedByDto;
}
