/**
 * DTO extendido para crear resultados con archivos Y correcciones
 * 
 * Extiende CreateBatchResultsWithFilesDto agregando soporte para correcciones
 * Se usa cuando el usuario corrige predicciones ANTES de guardarlas
 * 
 * Flujo:
 * 1. Frontend analiza imágenes → obtiene predicciones del ML
 * 2. Usuario corrige algunas predicciones antes de guardar
 * 3. Frontend envía:
 *    - predictions: Predicciones originales del ML
 *    - corrections: Array con las predicciones corregidas por el usuario
 *    - archivos de imagen
 * 
 * Backend:
 * - Guarda predicciones originales en Predictions
 * - Crea CorrectedResults para las que tienen corrección
 * - Marca el resultado como CORRECTED
 * 
 * Ejemplo:
 * {
 *   "patientId": 1,
 *   "userId": 2,
 *   "predictions": [
 *     { "prediction": "NUCLEAR", "confidencePercentage": 95, "dilution": "80" },
 *     { "prediction": "MITOTICO", "confidencePercentage": 80, "dilution": "160" }
 *   ],
 *   "corrections": [
 *     { "imageIndex": 1, "correctedPrediction": "CITOPLASMATICO", "observations": "Revisado" }
 *   ],
 *   "observations": "Análisis de ANAs"
 * }
 */

import { IsArray, ValidateNested, IsOptional, IsInt, IsNotEmpty, Min, IsEnum, IsString, Length } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateBatchResultsWithFilesDto } from './create-batch-results-with-files.dto';
import { PredictionClass } from '../../entities/results/result.types';

/**
 * DTO para una corrección indexada (antes de guardar predicción)
 */
export class IndexedCorrectionDto {
  @IsInt({ message: 'El índice de la imagen debe ser un número entero' })
  @Min(0, { message: 'El índice de la imagen debe ser mayor o igual a 0' })
  @IsNotEmpty({ message: 'El índice de la imagen es obligatorio' })
  imageIndex: number;

  @IsEnum(PredictionClass, { message: 'Predicción corregida inválida. Debe ser una de las clases ICAP válidas' })
  @IsNotEmpty({ message: 'La predicción corregida es obligatoria' })
  correctedPrediction: PredictionClass;

  @Length(1, 1000, { message: 'Las observaciones deben tener máximo 1000 caracteres' })
  @IsString({ message: 'Las observaciones deben ser un texto' })
  @IsOptional()
  observations?: string;
}

/**
 * DTO principal que extiende el DTO base
 */
export class CreateBatchResultsWithCorrectionsDto extends CreateBatchResultsWithFilesDto {
  @IsArray({ message: 'Las correcciones deben ser un array' })
  @ValidateNested({ each: true })
  @Type(() => IndexedCorrectionDto)
  @IsOptional()
  corrections?: IndexedCorrectionDto[];
}
