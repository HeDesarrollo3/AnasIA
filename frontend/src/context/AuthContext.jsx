import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import authService from '../services/api/authService';
import { limpiarTokens, obtenerTokens } from '../services/utils/tokenStorage';
import useNotificaciones from '../hooks/useNotificaciones';
import sessionManager from '../services/utils/sessionManager';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [inicializando, setInicializando] = useState(true); // Nuevo estado
  const [errorAuth, setErrorAuth] = useState(null);
  
  // Hook de notificaciones desde el contexto separado
  const { mostrarExito, mostrarError, mostrarAdvertencia } = useNotificaciones();

  // Configurar sessionManager con callback de notificaciones
  useEffect(() => {
    sessionManager.setNotificationCallback((notificacion) => {
      if (notificacion.type === 'warning') {
        mostrarAdvertencia(notificacion.mensaje, {
          titulo: notificacion.titulo
        });
      } else if (notificacion.type === 'error') {
        mostrarError(notificacion.mensaje, {
          titulo: notificacion.titulo
        });
      }
    });

    // Escuchar eventos de sesión expirada
    const removeSessionListener = sessionManager.addSessionListener((evento) => {
      if (evento.type === 'SESSION_EXPIRED') {
        setUsuario(null);
        setErrorAuth('Sesión expirada');
      }
    });

    return () => {
      removeSessionListener();
      sessionManager.cleanup();
    };
  }, [mostrarAdvertencia, mostrarError]);

  const iniciarSesion = useCallback(async (username, password) => {
    setCargando(true);
    setErrorAuth(null);
    try {
      const data = await authService.login(username, password);
      const userData = data.user || { username };
      setUsuario(userData);
      
      // Mostrar notificación de éxito
      mostrarExito(
        `¡Bienvenido ${(() => {
          // Construir nombre completo para la notificación de bienvenida
          const nombres = [
            userData.first_name,
            userData.middle_name,
            userData.last_name,
            userData.second_last_name
          ].filter(Boolean);
          
          return nombres.length > 0 ? nombres.join(' ') : userData.username;
        })()}!`,
        { 
          titulo: 'Sesión Iniciada',
        }
      );
      
      return { ok: true };
    } catch (e) {
      let errorMsg;
      let titulo = 'Error de autenticación';
      
      // Verificar si es un error de conexión con el servidor
      if (!e.response) {
        errorMsg = 'No se pudo conectar con el servidor. Por favor, verifica tu conexión a internet e intenta nuevamente.';
        titulo = 'Error de conexión';
      } else {
        let rawErrorMsg = e.response?.data?.detail || 
                         e.response?.data?.non_field_errors?.[0] || 
                         'Error de autenticación';
        
        // Traducir mensajes comunes del servidor al español
        if (rawErrorMsg === 'No active account found with the given credentials') {
          errorMsg = 'No se encontró una cuenta activa con las credenciales proporcionadas';
        } else {
          errorMsg = rawErrorMsg;
        }
      }
      
      setErrorAuth(e.response?.data || errorMsg);
      
      // Mostrar notificación de error
      mostrarError(errorMsg, {
        titulo: titulo
      });
      
      return { ok: false, error: e };
    } finally {
      setCargando(false);
    }
  }, [mostrarExito, mostrarError]);

  // const registrar = useCallback(async (formData) => {
  //   setCargando(true);
  //   setErrorAuth(null);
  //   try {
  //     const data = await authService.registrar(formData);
      
  //     return { ok: true, data };
  //   } catch (e) {
  //     let errorMsg;
  //     let titulo = 'Error en el registro';
      
  //     // Verificar si es un error de conexión con el servidor
  //     if (!e.response) {
  //       errorMsg = 'No se pudo conectar con el servidor. Por favor, verifica tu conexión a internet e intenta nuevamente.';
  //       titulo = 'Error de conexión';
  //       setErrorAuth(errorMsg);
  //     } else {
  //       const errorData = e.response?.data || 'Error al registrar';
  //       setErrorAuth(errorData);
        
  //       // Mostrar notificación de error específica
  //       errorMsg = typeof errorData === 'string' 
  //         ? errorData 
  //         : errorData.non_field_errors?.[0] || 'Error al crear la cuenta';
  //     }
        
  //     notificaciones.mostrarError(errorMsg, {
  //       titulo: titulo
  //     });
      
  //     return { ok: false, error: e };
  //   } finally {
  //     setCargando(false);
  //   }
  // }, [mostrarError]);

  const cerrarSesion = useCallback(async () => {
    setCargando(true);
    try {
      await authService.logout();
      mostrarExito('Sesión cerrada exitosamente', {
        titulo: 'Cerrar sesión',
        autoCloseMs: 4000
      });
    } catch (error) {
      // Log del error pero no falló en el lado cliente
      mostrarError('Error al cerrar sesión', {
        titulo: 'Cerrar sesión',
        autoCloseMs: 4000
      });
    } finally {
      limpiarTokens();
      setUsuario(null);
      setCargando(false);
    }
  }, [mostrarExito, mostrarError]);

  const cargarSesionInicial = useCallback(async () => {
    setInicializando(true);
    try {
      const tokens = obtenerTokens();
      if (tokens?.user && tokens?.access) {
        // VERIFICAR LA VALIDEZ DEL TOKEN CON EL SERVIDOR
        try {
          // Intentar obtener datos del usuario para validar que el token es válido
          const datosCompletos = await authService.actualizarDatosUsuario();
          setUsuario(datosCompletos);
        } catch (error) {
          // Si es 401, probablemente token expirado - usar sessionManager
          if (error.response?.status === 401) {
            sessionManager.handleRefreshTokenExpired(error);
          } else {
            // Otros errores, limpiar sesión silenciosamente
            limpiarTokens();
            setUsuario(null);
          }
        }
      } else {
        // No hay tokens válidos almacenados
      }
    } catch (error) {
      // En caso de error, limpiar tokens corruptos
      sessionManager.handleInvalidToken(error);
    } finally {
      setInicializando(false);
    }
  }, []);

  useEffect(() => {
    cargarSesionInicial();
  }, [cargarSesionInicial]);

  const valor = useMemo(() => ({
    usuario,
    cargando: cargando || inicializando, // Incluir inicializando en cargando
    errorAuth,
    iniciarSesion,
    // registrar,
    cerrarSesion,
    autenticado: !!usuario,
    inicializando
  }), [usuario, cargando, inicializando, errorAuth, iniciarSesion, cerrarSesion]);

  return (
    <AuthContext.Provider value={valor}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;