/**
 * DTO (Data Transfer Object) para actualización de pacientes
 * 
 * Define la estructura de datos para actualizar pacientes existentes
 * 
 * Características:
 * - Todos los campos son opcionales (actualización parcial)
 * - Permite actualización de información personal
 * - No incluye campos inmutables como patientId
 * 
 * Campos actualizables:
 * - fullName: Nombre completo
 * - documentType: Tipo de documento
 * - documentNumber: Número de documento
 * - gender: Género
 * - birthDate: Fecha de nacimiento
 * - phonePrefix: Prefijo telefónico
 * - phoneNumber: Número de teléfono
 * - email: Correo electrónico
 * 
 * Uso típico:
 * - Actualización de datos del paciente
 * - Corrección de información
 * - Actualización parcial de campos específicos
 * 
 * Validaciones:
 * - Todos los campos son opcionales
 * - Si se envían, deben cumplir las mismas validaciones que CreatePatientDto
 */

import { IsString, IsEnum, IsDateString, IsOptional, IsEmail, Length, Matches } from 'class-validator';
import { DocumentType, Gender } from '../../entities/patients/patient.types';

export class UpdatePatientDto {
  @Length(1, 100, { message: 'El nombre completo debe tener entre 1 y 100 caracteres' })
  @IsString({ message: 'El nombre completo debe ser un texto' })
  @IsOptional()
  fullName?: string;

  @IsEnum(DocumentType, { message: 'Tipo de documento inválido. Debe ser: CC, TI, CE, PA o RC' })
  @IsOptional()
  documentType?: DocumentType;

  @Length(1, 20, { message: 'El número de documento debe tener entre 1 y 20 caracteres' })
  @IsString({ message: 'El número de documento debe ser un texto' })
  @IsOptional()
  documentNumber?: string;

  @IsEnum(Gender, { message: 'Género inválido. Debe ser: M, F u OTHER' })
  @IsOptional()
  gender?: Gender;

  @IsDateString({}, { message: 'La fecha de nacimiento debe tener formato válido (YYYY-MM-DD)' })
  @IsOptional()
  birthDate?: string;

  @Matches(/^\+\d{1,4}$/, { message: 'El prefijo telefónico debe comenzar con + seguido de 1-4 dígitos (ej: +57)' })
  @Length(1, 5, { message: 'El prefijo telefónico debe tener entre 1 y 5 caracteres' })
  @IsString({ message: 'El prefijo telefónico debe ser un texto' })
  @IsOptional()
  phonePrefix?: string;

  @Matches(/^\d+$/, { message: 'El número de teléfono solo debe contener dígitos' })
  @Length(1, 15, { message: 'El número de teléfono debe tener entre 1 y 15 caracteres' })
  @IsString({ message: 'El número de teléfono debe ser un texto' })
  @IsOptional()
  phoneNumber?: string;

  @Length(1, 50, { message: 'El email debe tener máximo 50 caracteres' })
  @IsEmail({}, { message: 'El email debe tener un formato válido' })
  @IsOptional()
  email?: string;
}
