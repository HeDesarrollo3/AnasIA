import React, { createContext, useState, useCallback, useRef, useMemo } from 'react';
import NotificationContainer from '../components/common/NotificationContainer';

/**
 * Configuración centralizada de duraciones para notificaciones
 * Todos los tiempos están en milisegundos
 */
const DURACIONES_NOTIFICACION = {
  // Duraciones por tipo
  DEFAULT: 5000,      // 5 segundos - duración estándar
  SUCCESS: 4000,      // 4 segundos - éxito se puede leer rápido
  ERROR: 7000,        // 7 segundos - errores necesitan más tiempo
  WARNING: 5000,      // 5 segundos - advertencias duración estándar
  INFO: 4000,         // 4 segundos - información se puede leer rápido
  
  // Configuración de detección de duplicados
  VENTANA_DUPLICADOS: 5000, // 5 segundos para detectar duplicados
};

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
 * - Detección de duplicados para evitar spam
 */
const NotificationContext = createContext(null);

/**
 * Provider de notificaciones que encapsula toda la lógica
 */
export const NotificationProvider = ({ children }) => {
  const [notificaciones, setNotificaciones] = useState([]);
  const contadorId = useRef(0);
  const timersRef = useRef(new Map());
  const notificacionesRef = useRef(notificaciones);
  
  // Mantener ref actualizada sin causar re-renders
  React.useEffect(() => {
    notificacionesRef.current = notificaciones;
  }, [notificaciones]);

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
    
    // Limpiar timer si existe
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
    const ahora = Date.now();
    
    // Usar ref para evitar re-renders
    const existeDuplicado = notificacionesRef.current.some(notif => {
      const tiempoTranscurrido = ahora - notif.timestamp;
      return notif.type === notificacion.type &&
             notif.mensaje === notificacion.mensaje &&
             notif.titulo === (notificacion.titulo || getTituloDefault(notificacion.type)) &&
             tiempoTranscurrido < 1000; // Ventana de 1 segundo para duplicados
    });

    if (existeDuplicado) {
      return null; // No crear notificación duplicada
    }

    const id = generarId();
    
    // Determinar duración según el tipo si no se especifica
    let duracion = notificacion.autoCloseMs;
    if (duracion === undefined) {
      switch(notificacion.type) {
        case 'success':
          duracion = DURACIONES_NOTIFICACION.SUCCESS;
          break;
        case 'error':
          duracion = DURACIONES_NOTIFICACION.ERROR;
          break;
        case 'warning':
          duracion = DURACIONES_NOTIFICACION.WARNING;
          break;
        case 'info':
          duracion = DURACIONES_NOTIFICACION.INFO;
          break;
        default:
          duracion = DURACIONES_NOTIFICACION.DEFAULT;
      }
    }
    
    const nuevaNotificacion = {
      id,
      type: 'info',
      dismissible: true,
      ...notificacion,
      autoCloseMs: duracion,
      timestamp: ahora
    };

    setNotificaciones(prev => [...prev, nuevaNotificacion]);

    // NO configurar auto-cierre aquí
    // El componente AlertMessage maneja su propio auto-cierre con animación

    return id;
  }, [generarId]);

  /**
   * Helper para obtener título por defecto
   */
  const getTituloDefault = (type) => {
    switch(type) {
      case 'success': return 'Éxito';
      case 'error': return 'Error';
      case 'warning': return 'Advertencia';
      case 'info': return 'Información';
      default: return 'Información';
    }
  };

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
      autoCloseMs: DURACIONES_NOTIFICACION.SUCCESS,
      ...opciones
    });
  }, [agregarNotificacion]);

  const mostrarError = useCallback((mensaje, opciones = {}) => {
    return agregarNotificacion({
      type: 'error',
      titulo: opciones.titulo || 'Error',
      mensaje,
      autoCloseMs: DURACIONES_NOTIFICACION.ERROR,
      ...opciones
    });
  }, [agregarNotificacion]);

  const mostrarAdvertencia = useCallback((mensaje, opciones = {}) => {
    return agregarNotificacion({
      type: 'warning',
      titulo: opciones.titulo || 'Advertencia',
      mensaje,
      autoCloseMs: DURACIONES_NOTIFICACION.WARNING,
      ...opciones
    });
  }, [agregarNotificacion]);

  const mostrarInfo = useCallback((mensaje, opciones = {}) => {
    return agregarNotificacion({
      type: 'info',
      titulo: opciones.titulo || 'Información',
      mensaje,
      autoCloseMs: DURACIONES_NOTIFICACION.INFO,
      ...opciones
    });
  }, [agregarNotificacion]);

  // Valor del contexto - OPTIMIZADO para evitar re-renders innecesarios
  // Las funciones son estables (useCallback), NO incluimos 'notificaciones' aquí
  // Solo el NotificationContainer necesita acceso al array de notificaciones
  const valor = useMemo(() => ({
    // Configuración (por si se necesita acceso externo)
    duraciones: DURACIONES_NOTIFICACION,
    
    // Operaciones principales - TODAS ESTABLES
    agregarNotificacion,
    eliminarNotificacion,
    limpiarNotificaciones,
    
    // Funciones utilitarias - TODAS ESTABLES
    mostrarExito,
    mostrarError,
    mostrarAdvertencia,
    mostrarInfo,
  }), [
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