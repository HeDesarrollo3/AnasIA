/**
 * Configuración de clientes HTTP para la aplicación
 * 
 * Estructura de timeouts:
 * - DEFAULT (30s): Operaciones normales (login, perfil, etc.)
 * 
 * Los interceptores manejan automáticamente:
 * - Refresh de tokens JWT
 * - Headers de autorización
 * - Manejo de errores 401
 */

import axios from 'axios';
import { obtenerAccessToken, obtenerRefreshToken, guardarTokens, limpiarTokens } from '../services/utils/tokenStorage';
import sessionManager from '../services/utils/sessionManager';

const API_BASE = process.env.REACT_APP_API_BASE_URL;

// Configuración de timeouts centralizada
const TIMEOUT_CONFIG = {
  DEFAULT: 30000,        // 30 segundos para operaciones normales
};

const axiosClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: TIMEOUT_CONFIG.DEFAULT,
  maxBodyLength: Infinity,
  maxContentLength: Infinity
});

// Flag para evitar bucles de refresh paralelos
let solicitudRefreshEnCurso = null;

// Configurar interceptores para ambos clientes
const configurarInterceptores = (cliente) => {
  cliente.interceptors.request.use(
    (config) => {
      const access = obtenerAccessToken();
      if (access) {
        config.headers.Authorization = `Bearer ${access}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  cliente.interceptors.response.use(
    (response) => response,
    async (error) => {
      const original = error.config;

      // Si 401 y no hemos intentado refrescar aún
      if (error.response && error.response.status === 401 && !original._retry) {
        // CRÍTICO: No manejar 401 en rutas de autenticación (login, registro)
        // Estas rutas tienen 401 esperados por credenciales incorrectas
        const esRutaAuth = original.url?.includes('/auth/login') || 
                          original.url?.includes('/auth/registro') ||
                          original.url?.includes('/auth/usuarios');
        
        if (esRutaAuth) {
          // Dejar que el error se propague normalmente sin procesar
          return Promise.reject(error);
        }
        
        original._retry = true;
        const refresh = obtenerRefreshToken();
        
        // Si no hay refresh token, significa que la sesión ya expiró
        if (!refresh) {
          limpiarTokens();
          sessionManager.handleInvalidToken(error);
          return Promise.reject(error);
        }

        try {
          // Reutilizar la misma promesa si ya hay refresh en curso
          if (!solicitudRefreshEnCurso) {
            solicitudRefreshEnCurso = axios.post(`${API_BASE}/auth/refresh-access`, { refresh });
          }
          
          const { data } = await solicitudRefreshEnCurso;
          solicitudRefreshEnCurso = null;

          guardarTokens({
            access: data.access,
            refresh: data.refresh ?? refresh
          });

          original.headers.Authorization = `Bearer ${data.access}`;
          return cliente(original);
        } catch (e) {
          solicitudRefreshEnCurso = null;
          
          // Cuando el refresh falla con 401, significa que el refresh token expiró
          if (e.response?.status === 401) {
            sessionManager.handleRefreshTokenExpired(e);
          } else {
            // Otros errores (red, servidor, etc.)
            limpiarTokens();
            sessionManager.handleInvalidToken(e);
          }
          
          return Promise.reject(e);
        }
      }

      return Promise.reject(error);
    }
  );
};

// Aplicar interceptores
configurarInterceptores(axiosClient);

// Exportar configuración de timeouts para referencia
export { TIMEOUT_CONFIG };

export default axiosClient;