import React, { createContext, useState, useCallback, useRef, useMemo } from 'react';
import NotificationContainer from '../components/common/NotificationContainer';

/**
 * Contexto específico para la gestión de notificaciones
 * 
 * Características:
 * - Separado del contexto de autenticación para mayor modularidad
 * - Reutilizable en cualquier parte de la aplicación
 * - Gestión de múltiples notificaciones simultáneas
 * - Auto-cierre configurable por notificación
 * - Sistema de IDs únicos para control granular
 * - Cleanup automático para prevenir memory leaks
 */
const NotificationContext = createContext(null);

/**
 * Provider de notificaciones que encapsula toda la lógica
 */
export const NotificationProvider = ({ children }) => {
  const [notificaciones, setNotificaciones] = useState([]);
  const contadorId = useRef(0);
  const timersRef = useRef(new Map());

  /**
   * Genera un ID único para cada notificación
   */
  const generarId = useCallback(() => {
    contadorId.current += 1;
    return `notificacion_${contadorId.current}_${Date.now()}`;
  }, []);

  /**
   * Elimina una notificación específica
   * 
   * @param {string} id - ID de la notificación a eliminar
   */
  const eliminarNotificacion = useCallback((id) => {
    setNotificaciones(prev => prev.filter(notif => notif.id !== id));
    
    // Limpiar timer si existe (aunque ya no los usamos aquí)
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  /**
   * Añade una nueva notificación
   * 
   * @param {Object} notificacion - Configuración de la notificación
   * @param {string} notificacion.type - Tipo (success, error, warning, info)
   * @param {string} notificacion.mensaje - Mensaje principal
   * @param {string} notificacion.titulo - Título opcional
   * @param {number} notificacion.autoCloseMs - Tiempo de auto-cierre (0 = manual)
   * @param {boolean} notificacion.dismissible - Permite cierre manual
   * @returns {string} - ID de la notificación creada
   */
  const agregarNotificacion = useCallback((notificacion) => {
    const id = generarId();
    const nuevaNotificacion = {
      id,
      type: 'info',
      dismissible: true,
      ...notificacion,
      autoCloseMs: 4000, // Asegurar que siempre sea 4 segundos, sin importar lo que se pase
      fechaCreacion: new Date()
    };

    setNotificaciones(prev => [...prev, nuevaNotificacion]);

    // El auto-cierre se maneja desde el componente AlertMessage
    // No manejamos timers aquí para evitar conflictos

    return id;
  }, [generarId]);

  /**
   * Elimina todas las notificaciones
   */
  const limpiarNotificaciones = useCallback(() => {
    // Limpiar todos los timers
    timersRef.current.forEach(timer => clearTimeout(timer));
    timersRef.current.clear();
    
    setNotificaciones([]);
  }, []);

  /**
   * Funciones utilitarias para tipos específicos
   */
  const mostrarExito = useCallback((mensaje, opciones = {}) => {
    return agregarNotificacion({
      type: 'success',
      titulo: opciones.titulo || 'Éxito',
      mensaje,
      ...opciones
    });
  }, [agregarNotificacion]);

  const mostrarError = useCallback((mensaje, opciones = {}) => {
    return agregarNotificacion({
      type: 'error',
      titulo: opciones.titulo || 'Error',
      mensaje,
      ...opciones
    });
  }, [agregarNotificacion]);

  const mostrarAdvertencia = useCallback((mensaje, opciones = {}) => {
    return agregarNotificacion({
      type: 'warning',
      titulo: opciones.titulo || 'Advertencia',
      mensaje,
      ...opciones
    });
  }, [agregarNotificacion]);

  const mostrarInfo = useCallback((mensaje, opciones = {}) => {
    return agregarNotificacion({
      type: 'info',
      titulo: opciones.titulo || 'Información',
      mensaje,
      ...opciones
    });
  }, [agregarNotificacion]);

  const valor = useMemo(() => ({
    // Estado
    notificaciones,
    
    // Operaciones principales
    agregarNotificacion,
    eliminarNotificacion,
    limpiarNotificaciones,
    
    // Funciones utilitarias
    mostrarExito,
    mostrarError,
    mostrarAdvertencia,
    mostrarInfo,
  }), [
    notificaciones,
    agregarNotificacion,
    eliminarNotificacion,
    limpiarNotificaciones,
    mostrarExito,
    mostrarError,
    mostrarAdvertencia,
    mostrarInfo
  ]);

  return (
    <NotificationContext.Provider value={valor}>
      {children}
      <NotificationContainer 
        notificaciones={notificaciones}
        onClose={eliminarNotificacion}
      />
    </NotificationContext.Provider>
  );
};

export default NotificationContext;