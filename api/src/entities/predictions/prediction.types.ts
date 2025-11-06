/**
 * Tipos y enums para la entidad Prediction
 * 
 * Dilution - Diluciones estándar para análisis de muestras:
 * - Representa las diferentes diluciones de la muestra
 * - Valores: 80, 160, 320, 640, 1280, 2560 (representan 1:80, 1:160, 1:320, 1:640, 1:1280, 1:2560)
 */

export enum Dilution {
  DILUTION_80 = '80',
  DILUTION_160 = '160',
  DILUTION_320 = '320',
  DILUTION_640 = '640',
  DILUTION_1280 = '1280',
  DILUTION_2560 = '2560',
}

export const DILUTION_CHOICES = [
  { value: Dilution.DILUTION_80, label: '1:80' },
  { value: Dilution.DILUTION_160, label: '1:160' },
  { value: Dilution.DILUTION_320, label: '1:320' },
  { value: Dilution.DILUTION_640, label: '1:640' },
  { value: Dilution.DILUTION_1280, label: '1:1280' },
  { value: Dilution.DILUTION_2560, label: '1:2560' },
];
