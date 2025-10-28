/**
 * DTO para parámetros de paginación de pacientes
 * 
 * Define la estructura de los query parameters para paginación
 * 
 * Parámetros:
 * - page: Número de página (por defecto: 1)
 * - limit: Cantidad de elementos por página (por defecto: 10)
 * 
 * Uso: GET /api/v1/patients?page=1&limit=10
 */

import { IsOptional, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class PaginationQueryDto {
  @Type(() => Number)
  @IsInt({ message: 'La página debe ser un número entero' })
  @Min(1, { message: 'La página debe ser mayor o igual a 1' })
  @IsOptional()
  page?: number;

  @Type(() => Number)
  @IsInt({ message: 'El límite debe ser un número entero' })
  @Min(1, { message: 'El límite debe ser mayor o igual a 1' })
  @IsOptional()
  limit?: number;
}

/**
 * DTO para respuesta paginada
 * 
 * Estructura estándar para retornar datos paginados
 * 
 * Campos:
 * - data: Array de elementos de tipo T
 * - total: Total de elementos en la base de datos
 * - page: Página actual
 * - limit: Elementos por página
 * - totalPages: Total de páginas calculadas
 */

export interface PaginatedResponseDto<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
