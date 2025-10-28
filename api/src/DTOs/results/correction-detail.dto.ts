/**
 * DTO para mostrar el detalle de una corrección
 * 
 * Incluye todos los datos de la corrección con información del usuario que corrigió
 * 
 * Campos incluidos:
 * - correctedResultId: ID de la corrección
 * - correctedPrediction: Predicción corregida
 * - observations: Observaciones de la corrección
 * - correctedDate: Fecha y hora de la corrección
 * - correctedBy: Información básica del usuario que corrigió
 */

export interface CorrectedByDto {
  userId: number;
  username: string;
  fullName: string;
  position: string;
}

export interface CorrectionDetailDto {
  correctedResultId: number;
  correctedPrediction: string;
  observations?: string;
  correctedDate: Date;
  correctedBy: CorrectedByDto;
}
