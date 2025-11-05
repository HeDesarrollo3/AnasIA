/**
 * DTO para obtener el detalle completo de un resultado
 * 
 * Retorna todos los campos de la entidad Result
 * Incluye datos anidados del paciente, usuario y predicciones
 * 
 * Campos incluidos:
 * - resultId: ID del resultado
 * - dateAndHour: Fecha y hora del resultado
 * - observations: Observaciones generales del análisis (opcional)
 * - status: Estado del resultado
 * - patient: Datos completos del paciente (anidado)
 * - user: Datos básicos del usuario (anidado)
 * - predictions: Array de predicciones individuales con sus imágenes
 * 
 * Nota: patientId y userId se excluyen de la respuesta porque están 
 * incluidos en los objetos anidados patient y user
 */

import { Exclude, Expose, Type } from 'class-transformer';
import { ResultStatus } from '../../entities/results/result.types';
import { DocumentType, Gender } from '../../entities/patients/patient.types';
import { PredictionDetailDto } from '../predictions/prediction-detail.dto';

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
  observations?: string;

  @Expose()
  status: ResultStatus;

  @Expose()
  patient: PatientDetailDto;

  @Expose()
  user: UserBasicDto;

  @Expose()
  @Type(() => PredictionDetailDto)
  predictions: PredictionDetailDto[];
}
