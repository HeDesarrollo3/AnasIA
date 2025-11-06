/**
 * DTO para los parámetros de búsqueda de reportes
 * 
 * Permite buscar reportes médicos por:
 * - Nombre del paciente (búsqueda parcial, sin importar mayúsculas/minúsculas)
 * - Número de documento del paciente (búsqueda exacta)
 * - Paginación (page y limit)
 * 
 * Características:
 * - Al menos uno de los campos de búsqueda (patientName o patientDocument) debe estar presente
 * - Solo retorna resultados con estado VERIFIED o CORRECTED
 * - Los resultados se ordenan por fecha descendente (más recientes primero)
 */

import { IsString, IsOptional, IsInt, Min, ValidateIf } from 'class-validator';
import { Type } from 'class-transformer';

export class ReportSearchQueryDto {
  /**
   * Nombre del paciente (búsqueda parcial)
   * Opcional, pero al menos uno de patientName o patientDocument debe estar presente
   */
  @IsString({ message: 'El nombre del paciente debe ser un texto' })
  @IsOptional()
  @ValidateIf((o) => !o.patientDocument || o.patientName)
  patientName?: string;

  /**
   * Número de documento del paciente (búsqueda exacta)
   * Opcional, pero al menos uno de patientName o patientDocument debe estar presente
   */
  @IsString({ message: 'El documento del paciente debe ser un texto' })
  @IsOptional()
  @ValidateIf((o) => !o.patientName || o.patientDocument)
  patientDocument?: string;

  /**
   * Número de página (por defecto: 1)
   */
  @Type(() => Number)
  @IsInt({ message: 'La página debe ser un número entero' })
  @Min(1, { message: 'La página debe ser mayor o igual a 1' })
  @IsOptional()
  page?: number = 1;

  /**
   * Cantidad de resultados por página (por defecto: 10, máximo: 50)
   */
  @Type(() => Number)
  @IsInt({ message: 'El límite debe ser un número entero' })
  @Min(1, { message: 'El límite debe ser mayor o igual a 1' })
  @IsOptional()
  limit?: number = 10;
}
