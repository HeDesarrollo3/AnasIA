/**
 * DTO para la respuesta al crear un resultado
 * 
 * Retorna únicamente los datos del resultado creado
 * Sin incluir datos anidados de paciente y usuario
 * 
 * Campos incluidos:
 * - resultId: ID del resultado creado
 * - dateAndHour: Fecha y hora del resultado
 * - observations: Observaciones generales (puede ser null)
 * - status: Estado del resultado
 */

import { ResultStatus } from '../../entities/results/result.types';

export interface ResultCreatedDto {
  resultId: number;
  dateAndHour: Date;
  observations: string | null;
  status: ResultStatus;
}
