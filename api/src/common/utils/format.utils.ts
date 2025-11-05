/**
 * Utilidades de formateo para el sistema
 * 
 * Este archivo centraliza funciones de formateo reutilizables
 * para mantener consistencia en toda la aplicación.
 * 
 * Principios:
 * - DRY: Una sola fuente de verdad para formatos
 * - SRP: Cada función tiene una responsabilidad única
 * - Mantenibilidad: Fácil de actualizar y testear
 */

import * as path from 'path';

/**
 * Interfaz para cambios de dilución con información de imagen
 */
export interface DilutionChange {
  predictionId: number;
  oldDilution: string;
  newDilution: string;
  imagePath: string;
}

/**
 * Extrae el nombre corto del archivo desde una ruta completa
 * Elimina el timestamp y UUID del formato: uuid-timestamp-filename.ext
 * 
 * @param filePath - Ruta completa del archivo
 * @returns Nombre corto del archivo
 * 
 * @example
 * extractShortFilename('abc123-1234567890-imagen.jpg') // 'imagen.jpg'
 * extractShortFilename('/uploads/abc123-1234567890-foto.png') // 'foto.png'
 */
export function extractShortFilename(filePath: string): string {
  if (!filePath) return '';
  
  // Obtener solo el nombre del archivo (sin directorio)
  const filename = path.basename(filePath);
  
  // Patrón para archivos con formato: uuid-timestamp-originalname.ext
  // Captura todo después del segundo guion
  const match = filename.match(/^[a-f0-9-]+-\d+-(.+)$/i);
  
  if (match && match[1]) {
    return match[1]; // Devolver solo el nombre original
  }
  
  // Si no coincide con el patrón, devolver el nombre completo
  return filename;
}

/**
 * Formatea un valor de dilución a formato legible (ej: "5" -> "1:5")
 * 
 * @param dilution - Valor de dilución ('5', '10', '15', '20')
 * @returns Dilución formateada (ej: '1:5')
 * 
 * @example
 * formatDilution('5')  // '1:5'
 * formatDilution('10') // '1:10'
 */
export function formatDilution(dilution: string | number): string {
  return `1:${dilution}`;
}

/**
 * Formatea un cambio de dilución con formato legible incluyendo nombre de archivo
 * 
 * @param change - Objeto con información del cambio de dilución
 * @param includeImageName - Si se debe incluir el nombre del archivo
 * @returns String formateado con el cambio
 * 
 * @example
 * formatDilutionChange({ predictionId: 76, oldDilution: '20', newDilution: '5', imagePath: 'abc-123-foto.jpg' }, true)
 * // "foto.jpg: 1:20 -> 1:5"
 */
export function formatDilutionChange(change: DilutionChange, includeImageName: boolean = true): string {
  const oldDil = formatDilution(change.oldDilution);
  const newDil = formatDilution(change.newDilution);
  
  if (includeImageName && change.imagePath) {
    const shortFilename = extractShortFilename(change.imagePath);
    return `${shortFilename}: ${oldDil} -> ${newDil}`;
  }
  
  // Usar '->' en lugar de '→' para evitar problemas de encoding
  return `Prediccion #${change.predictionId}: ${oldDil} -> ${newDil}`;
}

/**
 * Formatea un array de cambios de dilución a JSON string
 * Ya no se usa, se mantiene por compatibilidad
 * 
 * @deprecated Usar campos separados en lugar de concatenar
 */
export function formatDilutionChangesForStorage(changes: DilutionChange[]): string | null {
  if (!changes || changes.length === 0) {
    return null;
  }

  return JSON.stringify(
    changes.map(change => ({
      predictionId: change.predictionId,
      oldDilution: change.oldDilution,
      newDilution: change.newDilution,
      imagePath: change.imagePath,
      formatted: formatDilutionChange(change),
    }))
  );
}
