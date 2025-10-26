/**
 * DTO para obtener el detalle completo de un paciente
 * 
 * Retorna todos los campos de la entidad Patient
 * 
 * Campos incluidos:
 * - patientId: ID del paciente
 * - fullName: Nombre completo del paciente
 * - documentType: Tipo de documento
 * - documentNumber: Número de documento
 * - gender: Género del paciente
 * - birthDate: Fecha de nacimiento
 * - phonePrefix: Prefijo telefónico
 * - phoneNumber: Número de teléfono
 * - email: Correo electrónico (opcional)
 */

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
