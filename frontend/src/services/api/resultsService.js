import axiosClient from '../../config/axios';

/**
 * Servicio para gestión de resultados médicos
 * 
 * Endpoints disponibles:
 * GET  /api/v1/results                    -> Lista paginada de resultados
 * GET  /api/v1/results/:id                -> Detalle de un resultado específico
 * POST /api/v1/results                    -> Crear nuevo resultado
 * PATCH /api/v1/results/:id               -> Actualizar resultado
 * POST /api/v1/results/:id/corrections    -> Crear corrección para un resultado
 * GET  /api/v1/results/:id/corrections    -> Obtener correcciones de un resultado
 */

const resultsService = {
  /**
   * Obtiene una lista paginada de resultados
   * 
   * @param {Object} params - Parámetros de consulta
   * @param {number} params.page - Número de página (default: 1)
   * @param {number} params.limit - Resultados por página (default: 10)
   * @param {string} params.status - Filtro por estado: PENDING | VERIFIED (opcional)
   * @returns {Promise<Object>} Respuesta paginada con lista de resultados
   * 
   * Respuesta:
   * {
   *   data: ResultListDto[],
   *   total: number,
   *   page: number,
   *   limit: number,
   *   totalPages: number
   * }
   */
  obtenerResultados: async ({ page = 1, limit = 10, status = null } = {}) => {
    try {
      const params = { page, limit };
      if (status) {
        params.status = status;
      }

      const { data } = await axiosClient.get('/results', { params });
      return data;
    } catch (error) {
      console.error('Error al obtener resultados:', error);
      throw error;
    }
  },

  /**
   * Obtiene el detalle completo de un resultado específico
   * 
   * @param {number} resultId - ID del resultado
   * @returns {Promise<Object>} Detalle completo del resultado (ResultDetailDto)
   */
  obtenerResultadoPorId: async (resultId) => {
    try {
      const { data } = await axiosClient.get(`/results/${resultId}`);
      return data;
    } catch (error) {
      console.error(`Error al obtener resultado ${resultId}:`, error);
      throw error;
    }
  },

  /**
   * Crea un nuevo resultado
   * 
   * @param {Object} resultData - Datos del resultado a crear
   * @param {string} resultData.prediction - Predicción realizada
   * @param {number} resultData.confidencePercentage - Porcentaje de confianza (0-100)
   * @param {string} resultData.status - Estado: PENDING | VERIFIED
   * @param {number} resultData.patientId - ID del paciente
   * @param {number} resultData.userId - ID del usuario que crea el resultado
   * @param {string} resultData.observations - Observaciones (opcional)
   * @returns {Promise<Object>} Resultado creado (ResultDetailDto)
   */
  crearResultado: async (resultData) => {
    try {
      const { data } = await axiosClient.post('/results', resultData);
      return data;
    } catch (error) {
      console.error('Error al crear resultado:', error);
      throw error;
    }
  },

  /**
   * Actualiza parcialmente un resultado
   * 
   * @param {number} resultId - ID del resultado a actualizar
   * @param {Object} updateData - Datos a actualizar
   * @param {string} updateData.status - Nuevo estado (opcional)
   * @param {string} updateData.observations - Nuevas observaciones (opcional)
   * @returns {Promise<Object>} Resultado actualizado (ResultDetailDto)
   */
  actualizarResultado: async (resultId, updateData) => {
    try {
      const { data } = await axiosClient.patch(`/results/${resultId}`, updateData);
      return data;
    } catch (error) {
      console.error(`Error al actualizar resultado ${resultId}:`, error);
      throw error;
    }
  },

  /**
   * Crea una corrección para un resultado
   * 
   * @param {number} resultId - ID del resultado a corregir
   * @param {Object} correctionData - Datos de la corrección
   * @param {string} correctionData.correctedPrediction - Nueva predicción corregida
   * @param {string} correctionData.observations - Observaciones de la corrección (opcional)
   * @returns {Promise<Object>} Corrección creada
   */
  crearCorreccion: async (resultId, correctionData) => {
    try {
      const { data } = await axiosClient.post(
        `/results/${resultId}/corrections`,
        correctionData
      );
      return data;
    } catch (error) {
      console.error(`Error al crear corrección para resultado ${resultId}:`, error);
      throw error;
    }
  },

  /**
   * Obtiene todas las correcciones de un resultado
   * 
   * @param {number} resultId - ID del resultado
   * @returns {Promise<Object[]>} Lista de correcciones
   */
  obtenerCorrecciones: async (resultId) => {
    try {
      const { data } = await axiosClient.get(`/results/${resultId}/corrections`);
      return data;
    } catch (error) {
      console.error(`Error al obtener correcciones del resultado ${resultId}:`, error);
      throw error;
    }
  },

  /**
   * Obtiene la última corrección de un resultado
   * 
   * @param {number} resultId - ID del resultado
   * @returns {Promise<Object>} Última corrección
   */
  obtenerUltimaCorreccion: async (resultId) => {
    try {
      const { data } = await axiosClient.get(`/results/${resultId}/corrections/latest`);
      return data;
    } catch (error) {
      console.error(`Error al obtener última corrección del resultado ${resultId}:`, error);
      throw error;
    }
  }
};

export default resultsService;
