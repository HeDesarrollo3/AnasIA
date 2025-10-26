/**
 * Tipos y enumeraciones para el módulo de trazabilidad
 * 
 * Definiciones:
 * 
 * EntityType - Tipos de entidades rastreables:
 * - USER: Usuario
 * - PATIENT: Paciente
 * - RESULT: Resultado
 * - CORRECTION: Corrección
 */

export enum EntityType {
  USER = 'USER',
  PATIENT = 'PATIENT',
  RESULT = 'RESULT',
  CORRECTION = 'CORRECTION',
}

export const ENTITY_TYPE_CHOICES = [
  { value: EntityType.USER, label: 'Usuario' },
  { value: EntityType.PATIENT, label: 'Paciente' },
  { value: EntityType.RESULT, label: 'Resultado' },
  { value: EntityType.CORRECTION, label: 'Corrección' },
];
