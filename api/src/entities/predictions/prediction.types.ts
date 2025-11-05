/**
 * Tipos y enums para la entidad Prediction
 * 
 * Dilution - Diluciones estándar para análisis de muestras:
 * - Representa las diferentes diluciones de la muestra
 * - Valores: 5, 10, 15, 20 (representan 1:5, 1:10, 1:15, 1:20)
 */

export enum Dilution {
  DILUTION_5 = '5',
  DILUTION_10 = '10',
  DILUTION_15 = '15',
  DILUTION_20 = '20',
}

export const DILUTION_CHOICES = [
  { value: Dilution.DILUTION_5, label: '1:5' },
  { value: Dilution.DILUTION_10, label: '1:10' },
  { value: Dilution.DILUTION_15, label: '1:15' },
  { value: Dilution.DILUTION_20, label: '1:20' },
];
