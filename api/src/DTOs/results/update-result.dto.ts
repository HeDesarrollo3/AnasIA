/**
 * DTO (Data Transfer Object) para actualización de resultados
 * 
 * Define la estructura de datos para actualizar resultados existentes
 * 
 * Características:
 * - Solo permite actualizar status y observations
 * - Ambos campos son opcionales (actualización parcial)
 * - No permite modificar otros campos por trazabilidad
 * 
 * Campos actualizables:
 * - status: Estado del resultado
 * - observations: Observaciones adicionales
 * 
 * Uso típico:
 * - Cambio de estado del resultado (workflow)
 * - Agregar o modificar observaciones
 * - Correcciones administrativas
 * 
 * Validaciones:
 * - Ambos campos son opcionales
 * - Si se envían, deben cumplir las validaciones correspondientes
 */

import { IsString, IsEnum, IsOptional, Length } from 'class-validator';
import { ResultStatus } from '../../entities/results/result.types';

export class UpdateResultDto {
  @IsEnum(ResultStatus, { message: 'Estado inválido. Debe ser: PENDING, CORRECTED o VERIFIED' })
  @IsOptional()
  status?: ResultStatus;

  @Length(1, 1000, { message: 'Las observaciones deben tener máximo 1000 caracteres' })
  @IsString({ message: 'Las observaciones deben ser un texto' })
  @IsOptional()
  observations?: string;
}
