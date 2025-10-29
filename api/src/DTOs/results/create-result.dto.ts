/**
 * DTO (Data Transfer Object) para creación de resultados
 * 
 * Define la estructura de datos requerida para crear un nuevo resultado
 * 
 * Campos obligatorios:
 * - prediction: Predicción realizada
 * - confidencePercentage: Porcentaje de confianza (0-100)
 * - status: Estado del resultado
 * - patientId: ID del paciente asociado
 * - userId: ID del usuario que crea el resultado
 * 
 * Campos opcionales:
 * - observations: Observaciones adicionales
 * 
 * Campos automáticos:
 * - dateAndHour: Se genera automáticamente al crear
 * - resultId: Autoincrementable
 * 
 * Validaciones aplicadas:
 * - Existencia de patientId y userId (en servicio)
 * - Rango de confidencePercentage (0-100)
 * - Formato y longitud de campos
 */

import { IsString, IsNotEmpty, IsEnum, IsNumber, IsInt, Min, Max, IsOptional, Length } from 'class-validator';
import { ResultStatus, PredictionClass } from '../../entities/results/result.types';

export class CreateResultDto {
  @IsEnum(PredictionClass, { message: 'Predicción inválida. Debe ser: NUCLEAR, MITOTICO, NEGATIVO o CITOPLASMATICO' })
  @IsNotEmpty({ message: 'La predicción es obligatoria' })
  prediction: PredictionClass;

  @Max(100, { message: 'El porcentaje de confianza no puede ser mayor a 100' })
  @Min(0, { message: 'El porcentaje de confianza no puede ser menor a 0' })
  @IsNumber({}, { message: 'El porcentaje de confianza debe ser un número' })
  @IsNotEmpty({ message: 'El porcentaje de confianza es obligatorio' })
  confidencePercentage: number;

  @IsEnum(ResultStatus, { message: 'Estado inválido. Debe ser: PENDING, CORRECTED o VERIFIED' })
  @IsNotEmpty({ message: 'El estado es obligatorio' })
  status: ResultStatus;

  @IsInt({ message: 'El ID del paciente debe ser un número entero' })
  @IsNotEmpty({ message: 'El ID del paciente es obligatorio' })
  patientId: number;

  @IsInt({ message: 'El ID del usuario debe ser un número entero' })
  @IsNotEmpty({ message: 'El ID del usuario es obligatorio' })
  userId: number;

  @Length(1, 1000, { message: 'Las observaciones deben tener máximo 1000 caracteres' })
  @IsString({ message: 'Las observaciones deben ser un texto' })
  @IsOptional()
  observations?: string;
}
