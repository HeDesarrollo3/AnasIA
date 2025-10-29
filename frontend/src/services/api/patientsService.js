import axios from '../../config/axios';

/**
 * Servicio para gestión de pacientes
 * Proporciona métodos para CRUD de pacientes
 */

const patientsService = {
  /**
   * Crear un nuevo paciente
   * @param {Object} patientData - Datos del paciente
   * @returns {Promise<Object>} - Paciente creado
   */
  createPatient: async (patientData) => {
    try {
      const response = await axios.post('/patients', patientData);
      return response.data;
    } catch (error) {
      console.error('Error creando paciente:', error);
      throw error;
    }
  },

  /**
   * Obtener un paciente por ID
   * @param {number} patientId - ID del paciente
   * @returns {Promise<Object>} - Datos del paciente
   */
  getPatientById: async (patientId) => {
    try {
      const response = await axios.get(`/patients/${patientId}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo paciente:', error);
      throw error;
    }
  },

  /**
   * Buscar paciente por documento
   * @param {string} documentType - Tipo de documento
   * @param {string} documentNumber - Número de documento
   * @returns {Promise<Object>} - Datos del paciente
   */
  getPatientByDocument: async (documentType, documentNumber) => {
    try {
      const response = await axios.get('/patients/document', {
        params: { documentType, documentNumber }
      });
      return response.data;
    } catch (error) {
      console.error('Error buscando paciente:', error);
      throw error;
    }
  },

  /**
   * Actualizar datos de un paciente
   * @param {number} patientId - ID del paciente
   * @param {Object} patientData - Datos a actualizar
   * @returns {Promise<Object>} - Paciente actualizado
   */
  updatePatient: async (patientId, patientData) => {
    try {
      const response = await axios.patch(`/patients/${patientId}`, patientData);
      return response.data;
    } catch (error) {
      console.error('Error actualizando paciente:', error);
      throw error;
    }
  },

  /**
   * Listar todos los pacientes con paginación
   * @param {Object} params - Parámetros de búsqueda y paginación
   * @returns {Promise<Object>} - Lista de pacientes
   */
  listPatients: async (params = {}) => {
    try {
      const response = await axios.get('/patients', { params });
      return response.data;
    } catch (error) {
      console.error('Error listando pacientes:', error);
      throw error;
    }
  }
};

export default patientsService;
