/**
 * DTO para agregar nuevas predicciones a un resultado existente
 *
 * Se usa cuando el usuario continúa un análisis existente y agrega nuevas imágenes.
 * Permite actualizar diluciones de predicciones existentes también.
 *
 * Flujo:
 * 1. Frontend envía: nuevas predicciones + archivos + diluciones actualizadas de existentes
 * 2. Backend guarda nuevos archivos
 * 3. Backend crea nuevas Predictions asociadas al mismo Result
 * 4. Backend actualiza diluciones de predicciones existentes si se modificaron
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
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PredictionClass, ResultStatus } from '../../entities/results/result.types';
import { Dilution } from '../../entities/predictions/prediction.types';

/**
 * DTO para una nueva predicción (sin imagePath)
 */
export class NewPredictionDto {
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
 * DTO para actualizar dilución de una predicción existente
 */
export class UpdateExistingPredictionDilutionDto {
  @IsInt({ message: 'El ID de la predicción debe ser un número entero' })
  @IsNotEmpty({ message: 'El ID de la predicción es obligatorio' })
  predictionId: number;

  @IsEnum(Dilution, { message: 'Dilución inválida. Debe ser: 80, 160, 320, 640, 1280 o 2560' })
  @IsNotEmpty({ message: 'La dilución es obligatoria' })
  dilution: Dilution;
}

/**
 * DTO principal para agregar predicciones a un resultado
 */
export class AddPredictionsToResultDto {
  @IsArray({ message: 'Las nuevas predicciones deben ser un array' })
  @ValidateNested({ each: true })
  @Type(() => NewPredictionDto)
  newPredictions: NewPredictionDto[];

  @IsOptional()
  @IsArray({ message: 'Las actualizaciones de dilución deben ser un array' })
  @ValidateNested({ each: true })
  @Type(() => UpdateExistingPredictionDilutionDto)
  updatedDilutions?: UpdateExistingPredictionDilutionDto[];

  @IsOptional()
  @Length(1, 1000, {
    message: 'Las observaciones deben tener máximo 1000 caracteres',
  })
  @IsString({ message: 'Las observaciones deben ser texto' })
  observations?: string;

  @IsOptional()
  @IsEnum(ResultStatus, {
    message: 'El estado debe ser uno de: PENDING, VERIFIED, CORRECTED',
  })
  status?: ResultStatus;
}
