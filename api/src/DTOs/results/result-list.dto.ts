/**
 * DTO para listar resultados de forma paginada
 *
 * Contiene los campos necesarios para visualización en listas
 * Incluye datos anidados del paciente, usuario y conteo de predicciones
 *
 * Campos incluidos:
 * - resultId: ID del resultado
 * - dateAndHour: Fecha y hora del resultado
 * - status: Estado del resultado
 * - patient: Datos básicos del paciente (anidado)
 * - user: Datos básicos del usuario que realizó el examen (anidado)
 * - predictionsCount: Cantidad de predicciones/imágenes asociadas
 */

import { ResultStatus } from '../../entities/results/result.types';
import { DocumentType } from '../../entities/patients/patient.types';

export interface PatientBasicDto {
  patientId: number;
  fullName: string;
  documentType: DocumentType;
  documentNumber: string;
  email?: string;
  phoneNumber?: string;
  phonePrefix?: string;
}

export interface UserBasicListDto {
  userId: number;
  fullName: string;
  username: string;
}

export interface ResultListDto {
  resultId: number;
  dateAndHour: Date;
  status: ResultStatus;
  patient: PatientBasicDto;
  user: UserBasicListDto;
  predictionsCount?: number;
}
