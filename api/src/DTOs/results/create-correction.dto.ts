/**
 * DTO para crear una corrección de resultado
 * 
 * Define la estructura de datos necesaria para corregir un resultado
 * 
 * Campos requeridos:
 * - correctedPrediction: Nueva predicción corregida (enum PredictionClass)
 * 
 * Campos opcionales:
 * - observations: Observaciones sobre la corrección
 * 
 * Validaciones:
 * - correctedPrediction debe ser uno de los valores del enum
 * - observations máximo 1000 caracteres
 */

import { IsString, IsNotEmpty, Length, IsOptional, IsEnum } from 'class-validator';
import { PredictionClass } from '../../entities/results/result.types';

export class CreateCorrectionDto {
  @IsEnum(PredictionClass, { message: 'Predicción corregida inválida. Debe ser: NUCLEAR, MITOTICO, NEGATIVO o CITOPLASMATICO' })
  @IsNotEmpty({ message: 'La predicción corregida es obligatoria' })
  correctedPrediction: PredictionClass;

  @Length(1, 1000, { message: 'Las observaciones deben tener máximo 1000 caracteres' })
  @IsString({ message: 'Las observaciones deben ser un texto' })
  @IsOptional()
  observations?: string;
}
