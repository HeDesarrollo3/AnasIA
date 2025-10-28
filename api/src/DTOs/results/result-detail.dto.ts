/**
 * DTO para obtener el detalle completo de un resultado
 * 
 * Retorna todos los campos de la entidad Result
 * Incluye datos anidados del paciente y usuario
 * 
 * Campos incluidos:
 * - resultId: ID del resultado
 * - dateAndHour: Fecha y hora del resultado
 * - prediction: Predicción realizada
 * - confidencePercentage: Porcentaje de confianza
 * - observations: Observaciones adicionales (opcional)
 * - status: Estado del resultado
 * - patient: Datos completos del paciente (anidado)
 * - user: Datos básicos del usuario (anidado)
 * 
 * Nota: patientId y userId se excluyen de la respuesta porque están 
 * incluidos en los objetos anidados patient y user
 */

import { Exclude, Expose } from 'class-transformer';
import { ResultStatus } from '../../entities/results/result.types';
import { DocumentType, Gender } from '../../entities/patients/patient.types';

export interface PatientDetailDto {
  patientId: number;
  fullName: string;
  documentType: DocumentType;
  documentNumber: string;
  gender: Gender;
  birthDate: Date;
  phonePrefix: string;
  phoneNumber: string;
  email?: string;
}

export interface UserBasicDto {
  userId: number;
  fullName: string;
  position: string;
}

@Exclude()
export class ResultDetailDto {
  @Expose()
  resultId: number;

  @Expose()
  dateAndHour: Date;

  @Expose()
  prediction: string;

  @Expose()
  confidencePercentage: number;

  @Expose()
  observations?: string;

  @Expose()
  status: ResultStatus;

  @Expose()
  patient: PatientDetailDto;

  @Expose()
  user: UserBasicDto;
}
