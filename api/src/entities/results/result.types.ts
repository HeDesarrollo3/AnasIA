/**
 * Tipos y enumeraciones para el módulo de resultados
 * 
 * Definiciones:
 * 
 * ResultStatus - Estados posibles de un resultado:
 * - PENDING: Pendiente de revisión
 * - CORRECTED: Corregido
 * - VERIFIED: Verificado
 * 
 * PredictionClass - Clases de predicción posibles:
 * - NUCLEAR: Patrón nuclear
 * - MITOTICO: Patrón mitótico
 * - NEGATIVO: Resultado negativo
 * - CITOPLASMATICO: Patrón citoplasmático
 */

export enum ResultStatus {
  PENDING = 'PENDING',
  CORRECTED = 'CORRECTED',
  VERIFIED = 'VERIFIED',
}

export enum PredictionClass {
  NUCLEAR = 'NUCLEAR',
  MITOTICO = 'MITOTICO',
  NEGATIVO = 'NEGATIVO',
  CITOPLASMATICO = 'CITOPLASMATICO',
}

export const RESULT_STATUS_CHOICES = [
  { value: ResultStatus.PENDING, label: 'Pendiente' },
  { value: ResultStatus.CORRECTED, label: 'Corregido' },
  { value: ResultStatus.VERIFIED, label: 'Verificado' },
];

export const PREDICTION_CLASS_CHOICES = [
  { value: PredictionClass.NUCLEAR, label: 'Nuclear' },
  { value: PredictionClass.MITOTICO, label: 'Mitótico' },
  { value: PredictionClass.NEGATIVO, label: 'Negativo' },
  { value: PredictionClass.CITOPLASMATICO, label: 'Citoplasmático' },
];
