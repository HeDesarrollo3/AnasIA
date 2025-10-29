import axiosClient from '../../config/axios';

/**
 * Servicio para gestión de usuarios del sistema
 * 
 * Endpoints disponibles:
 * GET    /api/v1/users           -> Listar usuarios (paginado)
 * GET    /api/v1/users/:id       -> Obtener usuario por ID
 * POST   /api/v1/users           -> Crear nuevo usuario
 * PATCH  /api/v1/users/:id       -> Actualizar usuario
 * DELETE /api/v1/users/:id       -> Desactivar usuario (soft delete)
 * 
 * Funcionalidades:
 * - CRUD completo de usuarios
 * - Paginación de resultados
 * - Gestión de errores específicos
 * - Manejo automático de tokens JWT
 */

const usersService = {
  /**
   * Obtiene la lista de usuarios paginada
   * 
   * @param {number} page - Número de página (default: 1)
   * @param {number} limit - Cantidad de resultados por página (default: 10)
   * @returns {Promise<Object>} Respuesta con estructura:
   * {
   *   data: UserListDto[],
   *   total: number,
   *   page: number,
   *   limit: number,
   *   totalPages: number
   * }
   */
  listarUsuarios: async (page = 1, limit = 10) => {
    try {
      const { data } = await axiosClient.get('/users', {
        params: { page, limit }
      });
      return data;
    } catch (error) {
      throw usersService._handleError(error, 'Error al obtener la lista de usuarios');
    }
  },

  /**
   * Obtiene los datos completos de un usuario específico
   * 
   * @param {number} userId - ID del usuario a obtener
   * @returns {Promise<Object>} Usuario con estructura UserDetailDto:
   * {
   *   userId: number,
   *   username: string,
   *   fullName: string,
   *   email: string,
   *   position: string,
   *   professionalCard: string,
   *   role: 'ADMIN' | 'ESTANDAR',
   *   isActive: boolean,
   *   dateJoined: Date,
   *   lastLogin: Date | null
   * }
   */
  obtenerUsuario: async (userId) => {
    try {
      const { data } = await axiosClient.get(`/users/${userId}`);
      return data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Usuario no encontrado');
      }
      throw usersService._handleError(error, 'Error al obtener el usuario');
    }
  },

  /**
   * Crea un nuevo usuario en el sistema
   * 
   * @param {Object} userData - Datos del usuario a crear
   * @param {string} userData.username - Nombre de usuario único (3-50 caracteres, solo letras, números, - y _)
   * @param {string} userData.fullName - Nombre completo (1-100 caracteres)
   * @param {string} userData.email - Email único y válido
   * @param {string} userData.password - Contraseña (mínimo 8 caracteres)
   * @param {string} userData.position - Cargo o posición (1-100 caracteres)
   * @param {string} userData.professionalCard - Tarjeta profesional (1-50 caracteres)
   * @param {string} [userData.role='ESTANDAR'] - Rol: 'ADMIN' o 'ESTANDAR'
   * @returns {Promise<Object>} Usuario creado (sin contraseña)
   */
  crearUsuario: async (userData) => {
    try {
      const { data } = await axiosClient.post('/users', userData);
      return data;
    } catch (error) {
      if (error.response?.status === 409) {
        const errorMsg = error.response.data?.message || '';
        if (errorMsg.includes('username')) {
          throw new Error('El nombre de usuario ya está en uso');
        }
        if (errorMsg.includes('email')) {
          throw new Error('El correo electrónico ya está registrado');
        }
        throw new Error('El usuario ya existe');
      }
      if (error.response?.status === 400) {
        const errorMsg = error.response.data?.message;
        if (Array.isArray(errorMsg)) {
          throw new Error(errorMsg[0]);
        }
        throw new Error(errorMsg || 'Datos inválidos');
      }
      throw usersService._handleError(error, 'Error al crear el usuario');
    }
  },

  /**
   * Actualiza los datos de un usuario existente
   * 
   * @param {number} userId - ID del usuario a actualizar
   * @param {Object} userData - Datos a actualizar (todos opcionales)
   * @param {string} [userData.fullName] - Nombre completo
   * @param {string} [userData.email] - Email
   * @param {string} [userData.position] - Cargo
   * @param {string} [userData.professionalCard] - Tarjeta profesional
   * @param {string} [userData.role] - Rol: 'ADMIN' o 'ESTANDAR'
   * @param {boolean} [userData.isActive] - Estado activo/inactivo
   * @returns {Promise<Object>} Usuario actualizado
   */
  actualizarUsuario: async (userId, userData) => {
    try {
      const { data } = await axiosClient.patch(`/users/${userId}`, userData);
      return data;
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Usuario no encontrado');
      }
      if (error.response?.status === 409) {
        const errorMsg = error.response.data?.message || '';
        if (errorMsg.includes('email')) {
          throw new Error('El correo electrónico ya está registrado por otro usuario');
        }
        throw new Error('Conflicto al actualizar el usuario');
      }
      if (error.response?.status === 400) {
        const errorMsg = error.response.data?.message;
        if (Array.isArray(errorMsg)) {
          throw new Error(errorMsg[0]);
        }
        throw new Error(errorMsg || 'Datos inválidos');
      }
      throw usersService._handleError(error, 'Error al actualizar el usuario');
    }
  },

  /**
   * Desactiva un usuario (soft delete)
   * 
   * @param {number} userId - ID del usuario a desactivar
   * @returns {Promise<void>}
   */
  eliminarUsuario: async (userId) => {
    try {
      await axiosClient.delete(`/users/${userId}`);
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error('Usuario no encontrado');
      }
      throw usersService._handleError(error, 'Error al eliminar el usuario');
    }
  },

  /**
   * Maneja errores de manera centralizada
   * @private
   */
  _handleError: (error, defaultMessage) => {
    if (error.response?.status === 401) {
      throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
    }
    
    if (error.response?.status === 403) {
      throw new Error('No tienes permisos para realizar esta acción.');
    }
    
    if (error.response?.status >= 500) {
      throw new Error('Error del servidor. Intenta nuevamente más tarde.');
    }
    
    throw new Error(error.message || defaultMessage);
  }
};

export default usersService;
