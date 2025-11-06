import axios from '../../config/axios';

/**
 * Servicio para gestión de archivos e imágenes base
 * Proporciona métodos para obtener imágenes de referencia
 * Todas las URLs pasan por el API con autenticación JWT
 */

const API_BASE = process.env.REACT_APP_API_BASE_URL;

const filesService = {
  /**
   * Obtiene todas las clases disponibles de imágenes base
   * @returns {Promise<string[]>} - Array de nombres de clases
   */
  getBaseImageClasses: async () => {
    try {
      const response = await axios.get('/files/base/classes');
      return response.data;
    } catch (error) {
      console.error('Error obteniendo clases de imágenes base:', error);
      throw error;
    }
  },

  /**
   * Obtiene las imágenes base de una clase específica
   * @param {string} className - Nombre de la clase (Citoplasmatico, Nuclear, etc.)
   * @returns {Promise<Array<{filename: string, url: string}>>} - Array de objetos con filename y url
   */
  getBaseImagesByClass: async (className) => {
    try {
      const response = await axios.get(`/files/base/${className}`);
      // Convertir URLs relativas a URLs completas
      const images = response.data.map(image => ({
        ...image,
        url: `${API_BASE}${image.url}`
      }));
      return images;
    } catch (error) {
      console.error(`Error obteniendo imágenes de la clase ${className}:`, error);
      throw error;
    }
  },

  /**
   * Extrae el nombre de archivo sin extensión
   * @param {string} filename - Nombre del archivo
   * @returns {string} - Nombre del archivo sin extensión
   */
  getImageName: (filename) => {
    if (!filename) return '';
    return filename.replace(/\.(jpg|jpeg|png|bmp|tiff)$/i, '');
  }
};

export default filesService;
