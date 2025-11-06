import axiosClient from '../../config/axios';

/**
 * Servicio para gestión de reportes médicos finalizados
 * 
 * Endpoints disponibles:
 * GET  /api/v1/reports/search    -> Búsqueda de reportes por nombre o documento del paciente
 * GET  /api/v1/reports/:id       -> Detalle completo de un reporte médico
 * 
 * Funcionalidades:
 * - Búsqueda paginada de reportes finalizados (VERIFIED o CORRECTED)
 * - Obtención de detalle completo con predicciones, correcciones e imágenes
 * - Manejo automático de tokens JWT
 */

const reportsService = {
  /**
   * Busca reportes médicos por nombre o documento del paciente
   * Solo retorna resultados finalizados (VERIFIED o CORRECTED)
   * 
   * @param {Object} params - Parámetros de búsqueda
   * @param {string} params.patientName - Nombre del paciente (búsqueda parcial, opcional)
   * @param {string} params.patientDocument - Documento del paciente (búsqueda exacta, opcional)
   * @param {number} params.page - Número de página (default: 1)
   * @param {number} params.limit - Resultados por página (default: 10, max: 50)
   * @returns {Promise<Object>} Respuesta paginada con lista de reportes
   * 
   * Validaciones:
   * - Al menos uno de patientName o patientDocument debe estar presente
   * 
   * Respuesta:
   * {
   *   data: ReportListDto[],
   *   total: number,
   *   page: number,
   *   limit: number,
   *   totalPages: number
   * }
   */
  buscarReportes: async ({ patientName, patientDocument, page = 1, limit = 10 } = {}) => {
    try {
      // Validación: al menos un criterio de búsqueda
      if (!patientName && !patientDocument) {
        throw new Error('Debe proporcionar al menos un criterio de búsqueda (nombre o documento del paciente)');
      }

      const params = { page, limit };
      
      if (patientName) {
        params.patientName = patientName.trim();
      }
      
      if (patientDocument) {
        params.patientDocument = patientDocument.trim();
      }

      const { data } = await axiosClient.get('/reports/search', { params });
      return data;
    } catch (error) {
      // Propagar el error para que el componente lo maneje
      throw error;
    }
  },

  /**
   * Obtiene el detalle completo de un reporte médico
   * 
   * @param {number} reportId - ID del resultado/reporte
   * @returns {Promise<Object>} Detalle completo del reporte (ReportDetailDto)
   * 
   * Respuesta incluye:
   * - Información completa del paciente (nombre, documento, género, fecha nacimiento, contacto)
   * - Médico responsable (quien verificó o corrigió el resultado)
   * - Lista de predicciones FINALES con sus imágenes y patrón final
   *   NOTA: El backend filtra y envía solo las predicciones finales relevantes para el reporte
   *   (predicciones agregadas más recientemente en caso de correcciones con nuevas imágenes)
   * - Fechas de creación y última modificación
   * - Observaciones del análisis
   */
  obtenerReportePorId: async (reportId) => {
    try {
      const { data } = await axiosClient.get(`/reports/${reportId}`);
      return data;
    } catch (error) {
      console.error(`Error al obtener detalle de reporte ${reportId}:`, error);
      throw error;
    }
  }
};

export default reportsService;
