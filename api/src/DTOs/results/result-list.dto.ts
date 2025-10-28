/**
 * DTO para listar resultados de forma paginada
 * 
 * Contiene los campos necesarios para visualización en listas
 * Incluye datos anidados del paciente
 * 
 * Campos incluidos:
 * - resultId: ID del resultado
 * - dateAndHour: Fecha y hora del resultado
 * - prediction: Predicción realizada
 * - confidencePercentage: Porcentaje de confianza
 * - status: Estado del resultado
 * - patient: Datos básicos del paciente (anidado)
 */

import { ResultStatus } from '../../entities/results/result.types';
import { DocumentType } from '../../entities/patients/patient.types';

export interface PatientBasicDto {
  patientId: number;
  fullName: string;
  documentType: DocumentType;
  documentNumber: string;
}

export interface ResultListDto {
  resultId: number;
  dateAndHour: Date;
  prediction: string;
  confidencePercentage: number;
  status: ResultStatus;
  patient: PatientBasicDto;
}
