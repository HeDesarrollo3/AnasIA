/**
 * Constantes de rutas para el módulo de trazabilidad
 * 
 * Centraliza todas las rutas del módulo para facilitar mantenimiento
 * y evitar duplicación de strings (Principio DRY)
 * 
 * Uso en controladores:
 * @Controller(TRACEABILITY_ROUTES.BASE)
 * @Get(TRACEABILITY_ROUTES.GET_ALL)
 */

export const TRACEABILITY_ROUTES = {
  BASE: 'api/v1/traceability',
  GET_ALL: '',              // GET /api/v1/traceability
  GET_BY_ID: ':id',         // GET /api/v1/traceability/:id
} as const;
