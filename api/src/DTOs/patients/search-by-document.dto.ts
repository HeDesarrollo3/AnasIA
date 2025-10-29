/**
 * DTO para búsqueda de paciente por documento
 * 
 * Query params para endpoint GET /api/v1/patients/document
 * 
 * Ejemplo:
 * GET /api/v1/patients/document?documentType=CC&documentNumber=1234567890
 */

import { IsEnum, IsString, IsNotEmpty, Length, Matches } from 'class-validator';
import { DocumentType } from '../../entities/patients/patient.types';

export class SearchByDocumentDto {
  /**
   * Tipo de documento
   * Valores permitidos: CC, TI, CE, PA, RC
   */
  @IsEnum(DocumentType, {
    message: 'El tipo de documento debe ser uno de: CC, TI, CE, PA, RC',
  })
  @IsNotEmpty({ message: 'El tipo de documento es obligatorio' })
  documentType: DocumentType;

  /**
   * Número de documento
   * Debe ser alfanumérico, entre 5 y 20 caracteres
   */
  @IsString({ message: 'El número de documento debe ser texto' })
  @IsNotEmpty({ message: 'El número de documento es obligatorio' })
  @Length(5, 20, { 
    message: 'El número de documento debe tener entre 5 y 20 caracteres' 
  })
  @Matches(/^[a-zA-Z0-9]+$/, {
    message: 'El número de documento solo puede contener letras y números',
  })
  documentNumber: string;
}
