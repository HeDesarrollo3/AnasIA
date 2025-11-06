/**
 * Constantes de rutas para el módulo de pacientes
 * 
 * Centraliza todas las rutas del módulo para facilitar mantenimiento
 * y evitar duplicación de strings (Principio DRY)
 * 
 * Uso en controladores:
 * @Controller(PATIENT_ROUTES.BASE)
 * @Get(PATIENT_ROUTES.GET_ALL)
 */

export const PATIENT_ROUTES = {
  BASE: 'api/v1/patients',
  GET_ALL: '',              // GET /api/v1/patients
  GET_BY_DOCUMENT: 'document', // GET /api/v1/patients/document
  GET_BY_ID: ':id',         // GET /api/v1/patients/:id
  CREATE: '',               // POST /api/v1/patients
  UPDATE: ':id',            // PATCH /api/v1/patients/:id
  DELETE: ':id',            // DELETE /api/v1/patients/:id
} as const;
