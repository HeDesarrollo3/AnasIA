/**
 * Constantes de rutas para el módulo de archivos
 *
 * Centraliza todas las rutas HTTP del FilesController
 * siguiendo el patrón DRY (Don't Repeat Yourself)
 * 
 * Estructura de endpoints:
 * - predictions/* : Imágenes analizadas por los usuarios
 * - base/*        : Imágenes de referencia del sistema
 */

export const FILES_ROUTES = {
  BASE: 'api/v1/files',
  
  // Endpoints para imágenes de predicción
  GET_PREDICTION_IMAGE: 'predictions/:filename',  // GET /api/v1/files/predictions/:filename
  DELETE_PREDICTION_IMAGE: 'predictions/:filename',  // DELETE /api/v1/files/predictions/:filename
  
  // Endpoints para imágenes base (referencia)
  GET_BASE_CLASSES: 'base/classes',  // GET /api/v1/files/base/classes
  GET_BASE_IMAGES: 'base/:className',  // GET /api/v1/files/base/:className
  GET_BASE_IMAGE: 'base/:className/:filename',  // GET /api/v1/files/base/:className/:filename
} as const;
