/**
 * Tipos y enumeraciones para el módulo de resultados
 * 
 * Definiciones:
 * 
 * ResultStatus - Estados posibles de un resultado:
 * - PENDING: Pendiente de revisión
 * - CORRECTED: Corregido
 * - VERIFIED: Verificado
 */

export enum ResultStatus {
  PENDING = 'PENDING',
  CORRECTED = 'CORRECTED',
  VERIFIED = 'VERIFIED',
}

export const RESULT_STATUS_CHOICES = [
  { value: ResultStatus.PENDING, label: 'Pendiente' },
  { value: ResultStatus.CORRECTED, label: 'Corregido' },
  { value: ResultStatus.VERIFIED, label: 'Verificado' },
];
