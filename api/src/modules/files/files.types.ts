/**
 * Tipos y constantes para el módulo de gestión de archivos
 *
 * Define:
 * - Tipos MIME permitidos para imágenes médicas
 * - Extensiones de archivo válidas
 * - Configuración de límites de tamaño
 * - Rutas de almacenamiento
 */

/**
 * Tipos MIME permitidos para imágenes
 */
export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/bmp',
  'image/tiff',
] as const;

/**
 * Extensiones de archivo permitidas
 */
export const ALLOWED_FILE_EXTENSIONS = [
  '.jpg',
  '.jpeg',
  '.png',
  '.bmp',
  '.tiff',
] as const;

/**
 * Tamaño máximo de archivo en bytes (10MB)
 * Configurable mediante variable de entorno MAX_FILE_SIZE
 */
export const MAX_FILE_SIZE = Number(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024; // 10MB por defecto

/**
 * Directorio base para uploads
 */
export const UPLOADS_BASE_DIR = process.env.UPLOADS_DIR || './uploads';

/**
 * Subdirectorio para imágenes de predicciones
 */
export const PREDICTIONS_UPLOAD_DIR = `${UPLOADS_BASE_DIR}/predictions`;

/**
 * Subdirectorio para imágenes base de referencia
 */
export const BASE_UPLOAD_DIR = `${UPLOADS_BASE_DIR}/base`;

/**
 * Número máximo de archivos por request
 */
export const MAX_FILES_PER_REQUEST = 20;

/**
 * Tipo de archivo permitido
 */
export type AllowedMimeType = typeof ALLOWED_MIME_TYPES[number];

/**
 * Extensión de archivo permitida
 */
export type AllowedFileExtension = typeof ALLOWED_FILE_EXTENSIONS[number];
