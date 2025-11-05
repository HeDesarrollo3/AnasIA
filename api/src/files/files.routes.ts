/**
 * Constantes de rutas para el módulo de archivos
 *
 * Centraliza todas las rutas HTTP del FilesController
 * siguiendo el patrón DRY (Don't Repeat Yourself)
 */

export const FILES_ROUTES = {
  BASE: 'api/v1/files',
  GET_PREDICTION_IMAGE: 'predictions/:filename',  // GET /api/v1/files/predictions/:filename
  DELETE_PREDICTION_IMAGE: 'predictions/:filename',  // DELETE /api/v1/files/predictions/:filename
} as const;
