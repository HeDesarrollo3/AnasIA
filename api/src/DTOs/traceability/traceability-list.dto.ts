/**
 * DTO para listado de trazabilidad
 * 
 * Contiene la información resumida para mostrar en la tabla
 * 
 * Columnas de la tabla:
 * - Usuario: Nombre completo del usuario que realizó la acción
 * - Fecha y Hora: Timestamp de la acción
 * - Tipo de Actividad: CREATE, UPDATE o DELETE (etiqueta en español)
 * - Paciente: Nombre del paciente (si aplica) o tipo de entidad
 * - Detalles del Cambio: Link para ver más información
 */

export class TraceabilityListDto {
  traceabilityId: number;
  
  // Usuario que realizó la actividad
  userFullName: string;
  userPosition: string; // Cargo del usuario
  
  // Información temporal
  dateAndHour: Date;
  
  // Tipo de actividad (solo etiqueta en español)
  activityTypeLabel: string; // "Crear", "Actualizar", "Eliminar"
}
