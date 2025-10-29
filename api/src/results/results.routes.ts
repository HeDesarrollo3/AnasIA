/**
 * Constantes de rutas para el módulo de resultados
 * 
 * Centraliza todas las rutas del módulo para facilitar mantenimiento
 * y evitar duplicación de strings (Principio DRY)
 * 
 * Uso en controladores:
 * @Controller(RESULT_ROUTES.BASE)
 * @Get(RESULT_ROUTES.GET_ALL)
 */

export const RESULT_ROUTES = {
  BASE: 'api/v1/results',
  GET_ALL: '',                              // GET /api/v1/results
  GET_BY_ID: ':id',                         // GET /api/v1/results/:id
  CREATE: '',                               // POST /api/v1/results
  CREATE_BATCH: 'batch',                    // POST /api/v1/results/batch
  UPDATE: ':id',                            // PATCH /api/v1/results/:id
  
  // Rutas de correcciones
  CREATE_CORRECTION: ':id/corrections',     // POST /api/v1/results/:id/corrections
  GET_CORRECTIONS: ':id/corrections',       // GET /api/v1/results/:id/corrections
  GET_LATEST_CORRECTION: ':id/corrections/latest', // GET /api/v1/results/:id/corrections/latest
} as const;
