/**
 * DTO para crear una corrección de resultado
 * 
 * Define la estructura de datos necesaria para corregir un resultado
 * 
 * Campos requeridos:
 * - correctedPrediction: Nueva predicción corregida
 * 
 * Campos opcionales:
 * - observations: Observaciones sobre la corrección
 * 
 * Validaciones:
 * - correctedPrediction debe tener entre 1 y 100 caracteres
 * - observations máximo 1000 caracteres
 */

import { IsString, IsNotEmpty, Length, IsOptional } from 'class-validator';

export class CreateCorrectionDto {
  @Length(1, 100, { message: 'La predicción corregida debe tener entre 1 y 100 caracteres' })
  @IsString({ message: 'La predicción corregida debe ser un texto' })
  @IsNotEmpty({ message: 'La predicción corregida es obligatoria' })
  correctedPrediction: string;

  @Length(1, 1000, { message: 'Las observaciones deben tener máximo 1000 caracteres' })
  @IsString({ message: 'Las observaciones deben ser un texto' })
  @IsOptional()
  observations?: string;
}
