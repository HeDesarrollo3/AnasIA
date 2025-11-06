/**
 * DTO para crear múltiples correcciones en batch para predicciones existentes
 * 
 * Define la estructura para crear varias correcciones de una sola vez
 * con un registro de trazabilidad consolidado
 * 
 * Campos requeridos:
 * - corrections: Array de correcciones a crear
 * 
 * Cada corrección incluye:
 * - predictionId: ID de la predicción a corregir
 * - correctedPrediction: Nueva predicción corregida (enum PredictionClass)
 * - observations: Observaciones opcionales de la corrección
 * 
 * Validaciones:
 * - corrections debe ser un array con al menos 1 corrección
 * - Cada corrección debe tener un predictionId válido
 * - correctedPrediction debe ser un valor del enum PredictionClass
 */

import { IsArray, ArrayMinSize, ValidateNested, IsEnum, IsInt, IsPositive, IsNotEmpty, IsString, Length, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { PredictionClass } from '../../entities/results/result.types';

/**
 * Clase para una corrección individual dentro del batch
 */
export class BatchCorrectionItemDto {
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

/**
 * DTO principal para el batch de correcciones
 */
export class CreateBatchCorrectionsExistingDto {
  @IsArray({ message: 'Las correcciones deben ser un array' })
  @ArrayMinSize(1, { message: 'Debe haber al menos una corrección' })
  @ValidateNested({ each: true })
  @Type(() => BatchCorrectionItemDto)
  corrections: BatchCorrectionItemDto[];
}
