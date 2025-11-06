/**
 * DTO para el detalle completo de un reporte
 * 
 * Extiende ResultDetailDto agregando información específica para reportes:
 * - Usuario que verificó o corrigió el resultado (médico responsable)
 * - Predicciones con sus correcciones (si existen)
 * - Datos completos del paciente para el encabezado del reporte
 * - Imágenes asociadas a cada predicción
 * 
 * Este DTO se usa para el modal "Ver Reporte" que muestra todos los detalles
 * del examen incluyendo:
 * - Datos del paciente
 * - Fecha y hora del examen
 * - Médico responsable de la verificación/corrección
 * - Todas las predicciones con sus imágenes
 * - Correcciones realizadas (si existen)
 * - Patrón final de cada predicción (original o corregido)
 */

import { Exclude, Expose, Type } from 'class-transformer';
import { ResultStatus } from '../../entities/results/result.types';
import { DocumentType, Gender } from '../../entities/patients/patient.types';
import { Dilution } from '../../entities/predictions/prediction.types';

/**
 * Información del médico que verificó o corrigió el resultado
 */
export interface MedicDetailDto {
  userId: number;
  fullName: string;
  professionalCard: string; // Tarjeta profesional (TP)
  email: string;
  username: string;
}

/**
 * Información completa del paciente para el reporte
 */
export interface PatientReportDto {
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

/**
 * Corrección de una predicción (si existe)
 */
export interface CorrectionInfoDto {
  correctedResultId: number;
  correctedPrediction: string;
  observations?: string;
  correctedDate: Date;
  correctedBy: number; // ID del usuario que corrigió
}

/**
 * Predicción con información completa para el reporte
 */
export interface PredictionReportDto {
  predictionId: number;
  prediction: string; // Predicción original
  confidencePercentage: number;
  imagePath: string;
  imageUrl: string; // URL completa para acceder a la imagen
  dilution: Dilution;
  correction?: CorrectionInfoDto; // Corrección si existe
  finalPattern: string; // Patrón final (original o corregido)
}

/**
 * DTO completo para el detalle de un reporte
 */
@Exclude()
export class ReportDetailDto {
  @Expose()
  resultId: number;

  @Expose()
  dateAndHour: Date;

  @Expose()
  observations?: string;

  @Expose()
  status: ResultStatus;

  @Expose()
  patient: PatientReportDto;

  @Expose()
  medic: MedicDetailDto; // Usuario que verificó o corrigió (último en modificar)

  @Expose()
  @Type(() => Object)
  predictions: PredictionReportDto[];

  @Expose()
  createdAt: Date; // Fecha de creación del resultado

  @Expose()
  lastModifiedAt: Date; // Última modificación (verificación o corrección)
}
