/**
 * DTO para detalle completo de trazabilidad
 * 
 * Estructura completa de información cuando se da clic en "Detalles del Cambio"
 * 
 * Secciones:
 * 1. Información General
 * 2. Usuario que realizó la actividad
 * 3. Información del Paciente/Usuario/Resultado afectado
 * 4. Detalles de la Actividad (campos modificados)
 */

/**
 * Información general de la trazabilidad
 */
export class GeneralInfoDto {
  dateAndHour: Date;
  activityType: string;
  activityTypeLabel: string; // "Crear", "Actualizar", "Eliminar"
}

/**
 * Información del usuario que realizó la actividad
 */
export class UserInfoDto {
  userId: number;
  username: string;
  fullName: string;
  position: string; // Cargo
  email: string;
}

/**
 * Información del paciente afectado
 */
export class PatientInfoDto {
  patientId: number;
  fullName: string;
  documentType: string;
  documentNumber: string;
}

/**
 * Información del usuario afectado
 */
export class AffectedUserInfoDto {
  userId: number;
  username: string;
  fullName: string;
  position: string;
  email: string;
}

/**
 * Información del resultado afectado
 */
export class ResultInfoDto {
  resultId: number;
  prediction: string;
  confidencePercentage: number;
  status: string;
  dateAndHour: Date;
  observations?: string;
}

/**
 * Cambio individual de un campo
 */
export class FieldChangeDto {
  fieldName: string;
  fieldLabel: string; // Nombre legible del campo
  previousValue: string;
  newValue: string;
}

/**
 * DTO completo de detalle de trazabilidad
 */
export class TraceabilityDetailDto {
  traceabilityId: number;
  
  // 1. Información General
  generalInfo: GeneralInfoDto;
  
  // 2. Usuario que realizó la actividad
  userInfo: UserInfoDto;
  
  // 3. Información de la entidad afectada
  entityType: string;
  entityTypeLabel: string;
  patientInfo?: PatientInfoDto;
  affectedUserInfo?: AffectedUserInfoDto;
  resultInfo?: ResultInfoDto;
  
  // 4. Detalles de la Actividad
  fieldChanges: FieldChangeDto[];
}
