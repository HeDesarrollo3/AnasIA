/**
 * DTO para parámetros de consulta de estadísticas
 * 
 * Define la estructura de los query parameters para obtener estadísticas
 * de resultados con filtros de fecha opcionales.
 * 
 * Parámetros opcionales:
 * - dateFrom: Fecha de inicio en formato YYYY-MM-DD
 * - dateTo: Fecha de fin en formato YYYY-MM-DD
 * 
 * Validaciones:
 * - El formato de las fechas debe ser YYYY-MM-DD
 * - dateFrom no puede ser posterior a dateTo
 * 
 * Uso: GET /api/v1/results/statistics?dateFrom=2025-01-01&dateTo=2025-12-31
 */

import { IsOptional, IsDateString, Matches } from 'class-validator';
import { IsDateBeforeOrEqual } from '../../common/utils/date-validation.utils';

export class StatisticsQueryDto {
  @IsOptional()
  @IsDateString(
    {},
    { message: 'La fecha desde debe tener formato YYYY-MM-DD' }
  )
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'La fecha desde debe tener formato YYYY-MM-DD'
  })
  @IsDateBeforeOrEqual('dateTo', {
    message: 'La fecha desde no puede ser posterior a la fecha hasta'
  })
  dateFrom?: string;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'La fecha hasta debe tener formato YYYY-MM-DD' }
  )
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'La fecha hasta debe tener formato YYYY-MM-DD'
  })
  dateTo?: string;
}
