/**
 * Tipos y enumeraciones para el módulo de trazabilidad
 * 
 * Definiciones:
 * 
 * ActivityType - Tipos de actividades registradas:
 * - CREATE: Creación de una entidad
 * - UPDATE: Actualización de una entidad
 * - DELETE: Eliminación de una entidad
 * 
 * EntityType - Tipos de entidades rastreables:
 * - USER: Usuario
 * - PATIENT: Paciente
 * - RESULT: Resultado
 * - CORRECTION: Corrección
 */

export enum ActivityType {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
}

export enum EntityType {
  USER = 'USER',
  PATIENT = 'PATIENT',
  RESULT = 'RESULT',
  CORRECTION = 'CORRECTION',
}

export const ACTIVITY_TYPE_CHOICES = [
  { value: ActivityType.CREATE, label: 'Crear' },
  { value: ActivityType.UPDATE, label: 'Actualizar' },
  { value: ActivityType.DELETE, label: 'Eliminar' },
];

export const ENTITY_TYPE_CHOICES = [
  { value: EntityType.USER, label: 'Usuario' },
  { value: EntityType.PATIENT, label: 'Paciente' },
  { value: EntityType.RESULT, label: 'Resultado' },
  { value: EntityType.CORRECTION, label: 'Corrección' },
];
