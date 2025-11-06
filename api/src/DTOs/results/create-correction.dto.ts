/**
 * DTO para crear una corrección de predicción
 * 
 * Define la estructura de datos necesaria para corregir una predicción específica
 * 
 * Campos requeridos:
 * - predictionId: ID de la predicción que se está corrigiendo
 * - correctedPrediction: Nueva predicción corregida (enum PredictionClass)
 * 
 * Campos opcionales:
 * - observations: Observaciones sobre la corrección
 * 
 * Validaciones:
 * - predictionId debe ser un número positivo
 * - correctedPrediction debe ser uno de los valores del enum PredictionClass
 * - observations máximo 1000 caracteres
 */

import { IsString, IsNotEmpty, Length, IsOptional, IsEnum, IsInt, IsPositive } from 'class-validator';
import { PredictionClass } from '../../entities/results/result.types';

export class CreateCorrectionDto {
  @IsInt({ message: 'El ID de la predicción debe ser un número entero' })
  @IsPositive({ message: 'El ID de la predicción debe ser positivo' })
  @IsNotEmpty({ message: 'El ID de la predicción es obligatorio' })
  predictionId: number;

  @IsEnum(PredictionClass, { message: 'Predicción corregida inválida. Debe ser una de las clases ICAP válidas' })
  @IsNotEmpty({ message: 'La predicción corregida es obligatoria' })
  correctedPrediction: PredictionClass;

  @Length(1, 1000, { message: 'Las observaciones deben tener máximo 1000 caracteres' })
  @IsString({ message: 'Las observaciones deben ser un texto' })
  @IsOptional()
  observations?: string;
}
