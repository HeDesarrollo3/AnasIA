/**
 * Tipos y enumeraciones para el módulo de pacientes
 * 
 * Definiciones:
 * 
 * DocumentType - Tipos de documento de identidad válidos:
 * - CC: Cédula de ciudadanía
 * - TI: Tarjeta de identidad
 * - CE: Cédula de extranjería
 * - PA: Pasaporte
 * - RC: Registro civil
 * 
 * Gender - Género del paciente:
 * - M: Masculino
 * - F: Femenino
 * - OTHER: Otro
 */

export enum DocumentType {
  CC = 'CC',
  TI = 'TI',
  CE = 'CE',
  PA = 'PA',
  RC = 'RC',
}

export enum Gender {
  M = 'M',
  F = 'F',
  OTHER = 'OTHER',
}

export const DOCUMENT_TYPE_CHOICES = [
  { value: DocumentType.CC, label: 'Cédula de Ciudadanía' },
  { value: DocumentType.TI, label: 'Tarjeta de Identidad' },
  { value: DocumentType.CE, label: 'Cédula de Extranjería' },
  { value: DocumentType.PA, label: 'Pasaporte' },
  { value: DocumentType.RC, label: 'Registro Civil' },
];

export const GENDER_CHOICES = [
  { value: Gender.M, label: 'Masculino' },
  { value: Gender.F, label: 'Femenino' },
  { value: Gender.OTHER, label: 'Otro' },
];
