/**
 * Definición de rutas para el módulo de reportes
 * 
 * Centraliza todas las rutas del módulo en un único archivo
 * para facilitar el mantenimiento y evitar duplicación
 */

export const REPORT_ROUTES = {
  BASE: 'api/v1/reports',
  SEARCH: 'search',
  GET_BY_ID: ':id',
} as const;
