/**
 * DTO (Data Transfer Object) para creación de resultados
 * 
 * Define la estructura de datos requerida para crear un nuevo resultado
 * 
 * Campos obligatorios:
 * - status: Estado del resultado
 * - patientId: ID del paciente asociado
 * - userId: ID del usuario que crea el resultado
 * 
 * Campos opcionales:
 * - observations: Observaciones generales del análisis
 * 
 * Campos automáticos:
 * - dateAndHour: Se genera automáticamente al crear
 * - resultId: Autoincrementable
 * 
 * Nota: Las predicciones individuales se crean por separado
 * usando CreateBatchResultsDto
 */

import { IsNotEmpty, IsEnum, IsInt, IsOptional, Length, IsString } from 'class-validator';
import { ResultStatus } from '../../entities/results/result.types';

export class CreateResultDto {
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
