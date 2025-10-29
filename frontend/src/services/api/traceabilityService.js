import axiosClient from '../../config/axios';

/**
 * Servicio para gestión de trazabilidad del sistema
 * 
 * Endpoints disponibles:
 * GET  /api/v1/traceability              -> Lista paginada de registros de trazabilidad
 * GET  /api/v1/traceability/:id          -> Detalle completo de un registro de trazabilidad
 */

const traceabilityService = {
  /**
   * Obtiene una lista paginada de registros de trazabilidad
   * 
   * @param {Object} params - Parámetros de consulta
   * @param {number} params.page - Número de página (default: 1)
   * @param {number} params.limit - Registros por página (default: 10)
   * @returns {Promise<Object>} Respuesta paginada con lista de registros
   * 
   * Respuesta:
   * {
   *   data: TraceabilityListDto[],
   *   total: number,
   *   page: number,
   *   limit: number,
   *   totalPages: number
   * }
   */
  obtenerRegistros: async ({ page = 1, limit = 10 } = {}) => {
    try {
      const params = { page, limit };
      const { data } = await axiosClient.get('/traceability', { params });
      return data;
    } catch (error) {
      // El hook maneja el error y las notificaciones
      throw error;
    }
  },

  /**
   * Obtiene el detalle completo de un registro de trazabilidad
   * 
   * @param {number} traceabilityId - ID del registro de trazabilidad
   * @returns {Promise<Object>} Detalle completo del registro (TraceabilityDetailDto)
   * 
   * Respuesta incluye:
   * - Información general (fecha, tipo de actividad)
   * - Usuario que realizó la actividad
   * - Información de la entidad afectada (Paciente/Usuario/Resultado)
   * - Lista de campos modificados con valores anteriores y actuales
   */
  obtenerDetallePorId: async (traceabilityId) => {
    try {
      const { data } = await axiosClient.get(`/traceability/${traceabilityId}`);
      return data;
    } catch (error) {
      console.error(`Error al obtener detalle de trazabilidad ${traceabilityId}:`, error);
      throw error;
    }
  }
};

export default traceabilityService;
