import axiosClient from '../../config/axios';

/**
 * Servicio para gestión de resultados médicos
 * 
 * Endpoints disponibles:
 * GET  /api/v1/results                              -> Lista paginada de resultados
 * GET  /api/v1/results/:id                          -> Detalle de un resultado específico
 * PATCH /api/v1/results/:id                         -> Actualizar resultado (status/observations)
 * POST /api/v1/results/batch/with-files             -> Crear resultado con predicciones y archivos
 * POST /api/v1/results/:id/predictions/with-files   -> Agregar predicciones a resultado existente
 * POST /api/v1/results/:id/corrections              -> Crear corrección para un resultado
 * GET  /api/v1/results/:id/corrections              -> Obtener correcciones de un resultado
 * GET  /api/v1/results/:id/corrections/latest       -> Obtener última corrección de un resultado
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
      // No hacer console.error aquí, el hook maneja el error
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
   * Crea un resultado con múltiples predicciones Y archivos de imagen
   * 
   * Este método maneja la subida de archivos y creación del resultado en una sola operación.
   * Usa multipart/form-data para enviar tanto los archivos como los datos.
   * 
   * NUEVO: Soporta correcciones opcionales al crear el resultado
   * 
   * @param {Object} resultData - Datos del resultado
   * @param {number} resultData.patientId - ID del paciente
   * @param {number} resultData.userId - ID del usuario
   * @param {Array} resultData.predictions - Array de predicciones (SIN imagePath)
   * @param {string} resultData.predictions[].prediction - Predicción original del ML
   * @param {number} resultData.predictions[].confidencePercentage - Confianza
   * @param {string} resultData.predictions[].dilution - Dilución
   * @param {Array} resultData.corrections - Array de correcciones opcionales
   * @param {number} resultData.corrections[].imageIndex - Índice de la imagen corregida
   * @param {string} resultData.corrections[].correctedPrediction - Predicción corregida
   * @param {string} resultData.corrections[].observations - Observaciones (opcional)
   * @param {string} resultData.observations - Observaciones generales (opcional)
   * @param {string} resultData.status - Estado (opcional, se ignora si hay correcciones)
   * @param {File[]} imageFiles - Array de archivos de imagen (File objects)
   * @returns {Promise<Object>} Resultado creado
   */
  crearResultadosBatchConArchivos: async (resultData, imageFiles) => {
    try {
      // Validar que hay archivos
      if (!imageFiles || imageFiles.length === 0) {
        throw new Error('Debe proporcionar al menos una imagen');
      }

      // Validar que el número de archivos coincide con las predicciones
      if (imageFiles.length !== resultData.predictions.length) {
        throw new Error(
          `El número de imágenes (${imageFiles.length}) debe coincidir con el número de predicciones (${resultData.predictions.length})`
        );
      }

      // Crear FormData
      const formData = new FormData();

      // Agregar archivos
      imageFiles.forEach(file => {
        formData.append('images', file);
      });

      // Agregar datos como JSON string
      formData.append('data', JSON.stringify(resultData));

      // Hacer la petición
      const { data } = await axiosClient.post('/results/batch/with-files', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return data;
    } catch (error) {
      console.error('Error al crear resultados con archivos:', error);
      throw error;
    }
  },

  /**
   * Agrega nuevas predicciones con archivos a un resultado existente
   * 
   * Permite continuar un análisis agregando más imágenes al mismo resultado.
   * También actualiza diluciones de predicciones existentes si se modificaron.
   * 
   * @param {number} resultId - ID del resultado existente
   * @param {Object} addData - Datos de las nuevas predicciones
   * @param {Array} addData.newPredictions - Nuevas predicciones (SIN imagePath)
   * @param {Array} addData.updatedDilutions - Diluciones actualizadas de predicciones existentes
   * @param {number} addData.updatedDilutions[].predictionId - ID de la predicción
   * @param {string} addData.updatedDilutions[].dilution - Nueva dilución
   * @param {string} addData.observations - Observaciones actualizadas (opcional)
   * @param {File[]} imageFiles - Array de nuevos archivos de imagen
   * @returns {Promise<Object>} Resultado actualizado
   */
  agregarPrediccionesAResultado: async (resultId, addData, imageFiles) => {
    try {
      // Validar que hay archivos
      if (!imageFiles || imageFiles.length === 0) {
        throw new Error('Debe proporcionar al menos una imagen nueva');
      }

      // Validar que el número de archivos coincide con las nuevas predicciones
      if (imageFiles.length !== addData.newPredictions.length) {
        throw new Error(
          `El número de imágenes (${imageFiles.length}) debe coincidir con el número de nuevas predicciones (${addData.newPredictions.length})`
        );
      }

      // Crear FormData
      const formData = new FormData();

      // Agregar archivos
      imageFiles.forEach(file => {
        formData.append('images', file);
      });

      // Agregar datos como JSON string
      formData.append('data', JSON.stringify(addData));

      // Hacer la petición
      const { data } = await axiosClient.post(`/results/${resultId}/predictions/with-files`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return data;
    } catch (error) {
      console.error('Error al agregar predicciones al resultado:', error);
      throw error;
    }
  },

  /**
   * Actualiza solo el estado de un resultado
   * 
   * @param {number} resultId - ID del resultado
   * @param {string} status - Nuevo estado (PENDING, CORRECTED, VERIFIED)
   * @returns {Promise<Object>} Resultado actualizado
   */
  actualizarEstado: async (resultId, status) => {
    try {
      const { data } = await axiosClient.patch(`/results/${resultId}`, { status });
      return data;
    } catch (error) {
      console.error(`Error al actualizar estado del resultado ${resultId}:`, error);
      throw error;
    }
  },

  /**
   * Actualiza un resultado (estado, observaciones, etc.)
   * 
   * @param {number} resultId - ID del resultado
   * @param {Object} updateData - Datos a actualizar
   * @param {string} updateData.status - Nuevo estado (opcional)
   * @param {string} updateData.observations - Nuevas observaciones (opcional)
   * @returns {Promise<Object>} Resultado actualizado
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
   * Crea una corrección para una predicción específica
   * 
   * @param {Object} correctionData - Datos de la corrección
   * @param {number} correctionData.predictionId - ID de la predicción a corregir
   * @param {string} correctionData.correctedPrediction - Nueva predicción corregida
   * @param {string} correctionData.observations - Observaciones de la corrección (opcional)
   * @returns {Promise<Object>} Corrección creada
   */
  crearCorreccion: async (correctionData) => {
    try {
      const { data } = await axiosClient.post(
        `/results/corrections`,
        correctionData
      );
      return data;
    } catch (error) {
      console.error(`Error al crear corrección para predicción ${correctionData.predictionId}:`, error);
      throw error;
    }
  },

  /**
   * Crea múltiples correcciones en batch con UN ÚNICO registro de trazabilidad
   * 
   * @param {Object[]} corrections - Array de correcciones
   * @param {number} corrections[].predictionId - ID de la predicción a corregir
   * @param {string} corrections[].correctedPrediction - Nueva predicción corregida
   * @param {string} corrections[].observations - Observaciones de la corrección (opcional)
   * @returns {Promise<Object[]>} Array de correcciones creadas
   */
  crearCorreccionesBatch: async (corrections) => {
    try {
      const { data } = await axiosClient.post(
        `/results/corrections/batch`,
        { corrections }
      );
      return data;
    } catch (error) {
      console.error('Error al crear correcciones en batch:', error);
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
  },

  /**
   * Obtiene estadísticas de resultados para el dashboard de análisis
   *
   * Calcula métricas basadas en datos reales de la base de datos:
   * - Total validados: Resultados con status VERIFIED o CORRECTED
   * - Precisión: % de resultados VERIFIED sin correcciones
   * - Tasa corrección: % de resultados CORRECTED (con correcciones)
   *
   * @param {Object} params - Parámetros opcionales
   * @param {string} params.dateFrom - Fecha inicio en formato YYYY-MM-DD (opcional)
   * @param {string} params.dateTo - Fecha fin en formato YYYY-MM-DD (opcional)
   * @returns {Promise<Object>} Estadísticas calculadas
   *
   * Respuesta:
   * {
   *   totalValidated: number,
   *   precision: number,
   *   correctionRate: number,
   *   totalVerifiedWithoutCorrections: number,
   *   totalCorrected: number
   * }
   */
  obtenerEstadisticas: async ({ dateFrom = null, dateTo = null } = {}) => {
    try {
      const params = {};
      if (dateFrom) {
        params.dateFrom = dateFrom;
      }
      if (dateTo) {
        params.dateTo = dateTo;
      }

      const { data } = await axiosClient.get('/results/statistics', { params });
      return data;
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      throw error;
    }
  }
};

export default resultsService;
