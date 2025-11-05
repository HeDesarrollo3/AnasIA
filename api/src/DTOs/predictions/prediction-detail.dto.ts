/**
 * DTO para el detalle de una predicción individual
 * 
 * Retorna la información completa de una predicción:
 * - predictionId: ID de la predicción
 * - prediction: Clase predicha
 * - confidencePercentage: Confianza de la predicción
 * - imagePath: Ruta relativa del archivo (para BD)
 * - imageUrl: URL completa para acceder a la imagen (generada automáticamente)
 * - dilution: Dilución de la muestra
 * 
 * La URL de la imagen se construye automáticamente en el servidor
 * usando la variable de entorno API_BASE_URL
 */

import { Exclude, Expose, Transform } from 'class-transformer';
import { Dilution } from '../../entities/predictions/prediction.types';

@Exclude()
export class PredictionDetailDto {
  @Expose()
  predictionId: number;

  @Expose()
  prediction: string;

  @Expose()
  confidencePercentage: number;

  @Expose()
  imagePath: string;

  /**
   * URL completa para acceder a la imagen
   * Se genera automáticamente a partir de imagePath
   * Ejemplo: http://localhost:3000/api/v1/files/predictions/uuid-123-imagen.jpg
   */
  @Expose()
  @Transform(({ obj }) => {
    if (!obj.imagePath) return null;
    const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000';
    return `${apiBaseUrl}/api/v1/files/predictions/${obj.imagePath}`;
  })
  imageUrl: string;

  @Expose()
  dilution: Dilution;
}
