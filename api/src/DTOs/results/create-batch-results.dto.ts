/**
 * DTO para crear múltiples resultados en batch
 * 
 * Permite guardar varios resultados de análisis de imágenes de una vez
 * Cada resultado está asociado a una imagen específica
 * 
 * Campos:
 * - patientId: ID del paciente común para todos los resultados
 * - results: Array de resultados individuales
 * - observations: Observaciones generales (opcional)
 */

import { IsInt, IsNotEmpty, IsArray, ValidateNested, IsOptional, IsString, Length, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';
import { PredictionClass, ResultStatus } from '../../entities/results/result.types';

/**
 * DTO para un resultado individual dentro del batch
 */
export class SingleResultDto {
  @IsNotEmpty({ message: 'La predicción es obligatoria' })
  prediction: PredictionClass;

  @IsNotEmpty({ message: 'El porcentaje de confianza es obligatorio' })
  confidencePercentage: number;

  @IsNotEmpty({ message: 'El estado es obligatorio' })
  status: ResultStatus;

  @IsString({ message: 'El nombre del archivo debe ser texto' })
  @IsNotEmpty({ message: 'El nombre del archivo es obligatorio' })
  fileName: string;

  @IsOptional()
  @IsString({ message: 'La ruta de la imagen debe ser texto' })
  imagePath?: string;
}

export class CreateBatchResultsDto {
  @IsInt({ message: 'El ID del paciente debe ser un número entero' })
  @IsNotEmpty({ message: 'El ID del paciente es obligatorio' })
  patientId: number;

  @IsInt({ message: 'El ID del usuario debe ser un número entero' })
  @IsNotEmpty({ message: 'El ID del usuario es obligatorio' })
  userId: number;

  @ArrayMinSize(1, { message: 'Debe proporcionar al menos un resultado' })
  @IsArray({ message: 'Los resultados deben ser un array' })
  @ValidateNested({ each: true })
  @Type(() => SingleResultDto)
  results: SingleResultDto[];

  @IsOptional()
  @Length(1, 1000, { message: 'Las observaciones deben tener máximo 1000 caracteres' })
  @IsString({ message: 'Las observaciones deben ser texto' })
  observations?: string;
}
