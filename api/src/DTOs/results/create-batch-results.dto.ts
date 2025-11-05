/**
 * DTO para crear múltiples resultados en batch
 * 
 * Permite guardar un resultado con múltiples predicciones de imágenes
 * Cada predicción está asociada a una imagen específica con su dilución
 * 
 * Campos:
 * - patientId: ID del paciente común para el resultado
 * - predictions: Array de predicciones individuales
 * - observations: Observaciones generales del análisis completo (opcional)
 */

import { IsInt, IsNotEmpty, IsArray, ValidateNested, IsOptional, IsString, Length, ArrayMinSize, IsEnum, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { PredictionClass, ResultStatus } from '../../entities/results/result.types';
import { Dilution } from '../../entities/predictions/prediction.types';

/**
 * DTO para una predicción individual dentro del batch
 */
export class SinglePredictionDto {
  @IsEnum(PredictionClass, { message: 'Predicción inválida. Debe ser una de las clases ICAP válidas' })
  @IsNotEmpty({ message: 'La predicción es obligatoria' })
  prediction: PredictionClass;

  @Max(100, { message: 'El porcentaje de confianza no puede ser mayor a 100' })
  @Min(0, { message: 'El porcentaje de confianza no puede ser menor a 0' })
  @IsNumber({}, { message: 'El porcentaje de confianza debe ser un número' })
  @IsNotEmpty({ message: 'El porcentaje de confianza es obligatorio' })
  confidencePercentage: number;

  @Length(1, 500, { message: 'La ruta de la imagen debe tener entre 1 y 500 caracteres' })
  @IsString({ message: 'La ruta de la imagen debe ser texto' })
  @IsNotEmpty({ message: 'La ruta de la imagen es obligatoria' })
  imagePath: string;

  @IsEnum(Dilution, { message: 'Dilución inválida. Debe ser: 5, 10, 15 o 20' })
  @IsNotEmpty({ message: 'La dilución es obligatoria' })
  dilution: Dilution;
}

export class CreateBatchResultsDto {
  @IsInt({ message: 'El ID del paciente debe ser un número entero' })
  @IsNotEmpty({ message: 'El ID del paciente es obligatorio' })
  patientId: number;

  @IsInt({ message: 'El ID del usuario debe ser un número entero' })
  @IsNotEmpty({ message: 'El ID del usuario es obligatorio' })
  userId: number;

  @ArrayMinSize(1, { message: 'Debe proporcionar al menos una predicción' })
  @IsArray({ message: 'Las predicciones deben ser un array' })
  @ValidateNested({ each: true })
  @Type(() => SinglePredictionDto)
  predictions: SinglePredictionDto[];

  @IsOptional()
  @Length(1, 1000, { message: 'Las observaciones deben tener máximo 1000 caracteres' })
  @IsString({ message: 'Las observaciones deben ser texto' })
  observations?: string;

  @IsOptional()
  @IsEnum(ResultStatus, { message: 'Estado inválido. Debe ser: PENDING, CORRECTED o VERIFIED' })
  status?: ResultStatus;
}
