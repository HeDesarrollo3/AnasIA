/**
 * DTO para query de paginación de trazabilidad
 * 
 * Campos opcionales:
 * - page: Número de página (default: 1)
 * - limit: Cantidad de registros por página (default: 10)
 * 
 * Validaciones:
 * - page: Debe ser un número entero positivo >= 1
 * - limit: Debe ser un número entero entre 1 y 100
 */

import { IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La página debe ser un número entero' })
  @Min(1, { message: 'La página debe ser mayor o igual a 1' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El límite debe ser un número entero' })
  @Min(1, { message: 'El límite debe ser al menos 1' })
  @Max(100, { message: 'El límite no puede ser mayor a 100' })
  limit?: number = 10;
}

/**
 * DTO para respuesta paginada genérica
 */
export class PaginatedResponseDto<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
