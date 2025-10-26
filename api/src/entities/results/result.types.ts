/**
 * Tipos y enumeraciones para el módulo de resultados
 * 
 * Definiciones:
 * 
 * ResultStatus - Estados posibles de un resultado:
 * - PENDING: Pendiente de revisión
 * - COMPLETED: Completado
 * - CORRECTED: Corregido
 * - VERIFIED: Revisado
 */

export enum ResultStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  CORRECTED = 'CORRECTED',
  VERIFIED = 'VERIFIED',
}

export const RESULT_STATUS_CHOICES = [
  { value: ResultStatus.PENDING, label: 'Pendiente' },
  { value: ResultStatus.COMPLETED, label: 'Completado' },
  { value: ResultStatus.CORRECTED, label: 'Corregido' },
  { value: ResultStatus.VERIFIED, label: 'Verificado' },
];
