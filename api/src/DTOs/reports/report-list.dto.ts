/**
 * DTO para la lista de reportes en búsqueda
 * 
 * Versión simplificada para mostrar en tablas de búsqueda
 * Incluye solo los datos esenciales para identificar el reporte
 * 
 * Campos incluidos:
 * - resultId: ID del resultado
 * - dateAndHour: Fecha y hora del análisis
 * - status: Estado del resultado (siempre VERIFIED o CORRECTED)
 * - patientName: Nombre completo del paciente
 * - patientDocument: Documento del paciente
 * - patientPhoneNumber: Teléfono del paciente (opcional)
 * - patientPhonePrefix: Prefijo telefónico (opcional)
 * - patientEmail: Email del paciente (opcional)
 * - observations: Observaciones del resultado (opcional)
 * 
 * Nota: Un resultado puede tener múltiples predicciones (patrones).
 * No se incluye un "patrón principal" porque cada predicción es independiente.
 */

import { ResultStatus } from '../../entities/results/result.types';

export interface ReportListDto {
  resultId: number;
  dateAndHour: Date;
  status: ResultStatus;
  patientName: string;
  patientDocument: string;
  patientPhoneNumber?: string;
  patientPhonePrefix?: string;
  patientEmail?: string;
  observations?: string;
}
