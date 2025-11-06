/**
 * DTO para crear resultados con archivos de imagen
 *
 * Se usa cuando el frontend sube las imágenes directamente al backend
 * en lugar de solo proporcionar las rutas.
 *
 * Diferencias con CreateBatchResultsDto:
 * - Las predicciones NO incluyen imagePath (se recibe como archivo)
 * - Se espera que los archivos vengan en el request como multipart/form-data
 * - El orden de las predicciones debe coincidir con el orden de los archivos
 *
 * Flujo:
 * 1. Frontend envía: datos JSON + archivos de imagen
 * 2. Backend guarda archivos y obtiene nombres únicos
 * 3. Backend crea Result + Predictions con imagePath = nombre guardado
 */

import {
  IsInt,
  IsNotEmpty,
  IsArray,
  ValidateNested,
  IsOptional,
  IsString,
  Length,
  ArrayMinSize,
  IsEnum,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PredictionClass, ResultStatus } from '../../entities/results/result.types';
import { Dilution } from '../../entities/predictions/prediction.types';

/**
 * DTO para una predicción individual SIN imagePath
 * El imagePath se generará al guardar el archivo
 */
export class SinglePredictionWithoutImageDto {
  @IsEnum(PredictionClass, {
    message: 'Predicción inválida. Debe ser una de las clases ICAP válidas',
  })
  @IsNotEmpty({ message: 'La predicción es obligatoria' })
  prediction: PredictionClass;

  @Max(100, { message: 'El porcentaje de confianza no puede ser mayor a 100' })
  @Min(0, { message: 'El porcentaje de confianza no puede ser menor a 0' })
  @IsNumber({}, { message: 'El porcentaje de confianza debe ser un número' })
  @IsNotEmpty({ message: 'El porcentaje de confianza es obligatorio' })
  confidencePercentage: number;

  @IsEnum(Dilution, { message: 'Dilución inválida. Debe ser: 80, 160, 320, 640, 1280 o 2560' })
  @IsNotEmpty({ message: 'La dilución es obligatoria' })
  dilution: Dilution;
}

/**
 * DTO para crear resultados con archivos
 */
export class CreateBatchResultsWithFilesDto {
  @IsInt({ message: 'El ID del paciente debe ser un número entero' })
  @IsNotEmpty({ message: 'El ID del paciente es obligatorio' })
  patientId: number;

  @IsInt({ message: 'El ID del usuario debe ser un número entero' })
  @IsNotEmpty({ message: 'El ID del usuario es obligatorio' })
  userId: number;

  @ArrayMinSize(1, { message: 'Debe proporcionar al menos una predicción' })
  @IsArray({ message: 'Las predicciones deben ser un array' })
  @ValidateNested({ each: true })
  @Type(() => SinglePredictionWithoutImageDto)
  predictions: SinglePredictionWithoutImageDto[];

  @IsOptional()
  @Length(1, 1000, {
    message: 'Las observaciones deben tener máximo 1000 caracteres',
  })
  @IsString({ message: 'Las observaciones deben ser texto' })
  observations?: string;

  @IsOptional()
  @IsEnum(ResultStatus, {
    message: 'Estado inválido. Debe ser: PENDING, CORRECTED o VERIFIED',
  })
  status?: ResultStatus;
}
