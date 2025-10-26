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
  @IsOptional()
  @IsString({ message: 'El nombre completo debe ser un texto' })
  @Length(1, 100, { message: 'El nombre completo debe tener entre 1 y 100 caracteres' })
  fullName?: string;

  @IsOptional()
  @IsEnum(DocumentType, { message: 'Tipo de documento inválido. Debe ser: CC, TI, CE, PA o RC' })
  documentType?: DocumentType;

  @IsOptional()
  @IsString({ message: 'El número de documento debe ser un texto' })
  @Length(1, 20, { message: 'El número de documento debe tener entre 1 y 20 caracteres' })
  documentNumber?: string;

  @IsOptional()
  @IsEnum(Gender, { message: 'Género inválido. Debe ser: M, F u OTHER' })
  gender?: Gender;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha de nacimiento debe tener formato válido (YYYY-MM-DD)' })
  birthDate?: Date;

  @IsOptional()
  @IsString({ message: 'El prefijo telefónico debe ser un texto' })
  @Length(1, 5, { message: 'El prefijo telefónico debe tener entre 1 y 5 caracteres' })
  @Matches(/^\+\d{1,4}$/, { message: 'El prefijo telefónico debe comenzar con + seguido de 1-4 dígitos (ej: +57)' })
  phonePrefix?: string;

  @IsOptional()
  @IsString({ message: 'El número de teléfono debe ser un texto' })
  @Length(1, 15, { message: 'El número de teléfono debe tener entre 1 y 15 caracteres' })
  @Matches(/^\d+$/, { message: 'El número de teléfono solo debe contener dígitos' })
  phoneNumber?: string;

  @IsOptional()
  @IsEmail({}, { message: 'El email debe tener un formato válido' })
  @Length(1, 50, { message: 'El email debe tener máximo 50 caracteres' })
  email?: string;
}
