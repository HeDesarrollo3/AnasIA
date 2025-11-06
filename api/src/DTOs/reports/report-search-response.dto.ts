/**
 * Respuesta paginada para búsqueda de reportes
 * Reutiliza el tipo genérico PaginatedResponseDto
 */

export interface ReportSearchResponseDto<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
