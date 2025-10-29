/**
 * DTO (Data Transfer Object) para creación de pacientes
 * 
 * Define la estructura de datos requerida para crear un nuevo paciente
 * 
 * Campos obligatorios:
 * - fullName: Nombre completo del paciente
 * - documentType: Tipo de documento (CC, TI, CE, PA, RC)
 * - documentNumber: Número de documento
 * - gender: Género (M, F, OTHER)
 * - birthDate: Fecha de nacimiento
 * - phonePrefix: Prefijo telefónico
 * - phoneNumber: Número de teléfono
 * 
 * Campos opcionales:
 * - email: Correo electrónico (opcional según entidad)
 * 
 * Validaciones aplicadas:
 * - Unicidad de documentType + documentNumber (en servicio)
 * - Formato y longitud de campos
 * - Validaciones automáticas con class-validator
 */

import { IsString, IsNotEmpty, IsEnum, IsDateString, IsOptional, IsEmail, Length, Matches } from 'class-validator';
import { DocumentType, Gender } from '../../entities/patients/patient.types';

export class CreatePatientDto {
  @Length(1, 100, { message: 'El nombre completo debe tener entre 1 y 100 caracteres' })
  @IsString({ message: 'El nombre completo debe ser un texto' })
  @IsNotEmpty({ message: 'El nombre completo es obligatorio' })
  fullName: string;

  @IsEnum(DocumentType, { message: 'Tipo de documento inválido. Debe ser: CC, TI, CE, PA o RC' })
  @IsNotEmpty({ message: 'El tipo de documento es obligatorio' })
  documentType: DocumentType;

  @Length(1, 20, { message: 'El número de documento debe tener entre 1 y 20 caracteres' })
  @IsString({ message: 'El número de documento debe ser un texto' })
  @IsNotEmpty({ message: 'El número de documento es obligatorio' })
  documentNumber: string;

  @IsEnum(Gender, { message: 'Género inválido. Debe ser: M, F u OTHER' })
  @IsNotEmpty({ message: 'El género es obligatorio' })
  gender: Gender;

  @IsDateString({}, { message: 'La fecha de nacimiento debe tener formato válido (YYYY-MM-DD)' })
  @IsNotEmpty({ message: 'La fecha de nacimiento es obligatoria' })
  birthDate: string;

  @Matches(/^\+\d{1,4}$/, { message: 'El prefijo telefónico debe comenzar con + seguido de 1-4 dígitos (ej: +57)' })
  @Length(1, 5, { message: 'El prefijo telefónico debe tener entre 1 y 5 caracteres' })
  @IsString({ message: 'El prefijo telefónico debe ser un texto' })
  @IsNotEmpty({ message: 'El prefijo telefónico es obligatorio' })
  phonePrefix: string;

  @Matches(/^\d+$/, { message: 'El número de teléfono solo debe contener dígitos' })
  @Length(1, 15, { message: 'El número de teléfono debe tener entre 1 y 15 caracteres' })
  @IsString({ message: 'El número de teléfono debe ser un texto' })
  @IsNotEmpty({ message: 'El número de teléfono es obligatorio' })
  phoneNumber: string;

  @Length(1, 50, { message: 'El email debe tener máximo 50 caracteres' })
  @IsEmail({}, { message: 'El email debe tener un formato válido' })
  @IsOptional()
  email?: string;
}
