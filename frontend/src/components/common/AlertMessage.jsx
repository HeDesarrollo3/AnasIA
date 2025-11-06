import React, { useState, useEffect, useCallback } from 'react';
import { IconoExito, IconoError, IconoAdvertencia, IconoInfo } from '../Icons/icons';
import { colors } from '../../config/colors';
import './AlertMessage.css';

/**
 * Componente de mensajes de alerta reutilizable y completamente responsivo
 * Adaptado para el sistema de pre-triaje médico con mejoras en accesibilidad y tema oscuro
 * 
 * Características:
 * - Variants predefinidos con iconos profesionales de Lucide React
 * - Cierre automático opcional
 * - Botón de cierre funcional con mejor contraste
 * - Animaciones suaves de entrada/salida
 * - Accesibilidad completa (ARIA roles)
 * - Gestión de estado interno para auto-cierre
 * - Integrado con el sistema de colores del proyecto
 * - Completamente responsivo (se adapta a móviles y desktop)
 * - Texto con word-break para prevenir overflow
 * - Colores optimizados para tema oscuro con mejor contraste
 * - Posicionamiento centrado en móviles
 * - Efectos visuales mejorados con backdrop-blur
 * 
 * @param {Object} props
 * @param {string} props.type - Tipo de alerta (success, error, warning, info)
 * @param {string} props.mensaje - Texto del mensaje
 * @param {boolean} props.dismissible - Permite cerrar la alerta
 * @param {Function} props.onClose - Callback al cerrar
 * @param {string} props.titulo - Título opcional
 * @param {number} props.autoCloseMs - Milisegundos para auto-cierre (0 = no auto-cierre)
 * @param {boolean} props.mostrarIcono - Mostrar icono del tipo de alerta
 */
const AlertMessage = ({
  type = 'info',
  mensaje,
  dismissible = true,
  onClose,
  titulo,
  children,
  autoCloseMs = 0, // 0 = No auto-cierre (se maneja desde NotificationContext)
  mostrarIcono = true
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  // Manejar cierre con animación
  const manejarCierre = useCallback((event) => {
    // CRÍTICO: Prevenir cualquier comportamiento por defecto del navegador
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    if (!isExiting) {
      setIsExiting(true);
      // Esperar a que termine la animación antes de eliminar el componente
      setTimeout(() => {
        setIsVisible(false);
        onClose && onClose();
      }, 500); // Duración de la animación de salida (500ms para coincidir con duration-500)
    }
  }, [onClose, isExiting]);

  // Auto-cierre del mensaje - Solo si autoCloseMs > 0
  useEffect(() => {
    if (autoCloseMs > 0) {
      const timer = setTimeout(() => {
        manejarCierre();
      }, autoCloseMs);

      return () => clearTimeout(timer);
    }
  }, [manejarCierre, autoCloseMs]);

  // Return condicional después de todos los hooks
  if (!mensaje && !children) return null;
  if (!isVisible) return null;

  const configuracionTipos = {
    success: {
      bgColor: colors.notifications.success.background,
      borderColor: colors.notifications.success.border,
      textColor: colors.notifications.success.text,
      titleColor: colors.notifications.success.text,
      iconColor: colors.notifications.success.text,
      ComponenteIcono: IconoExito,
      ariaLabel: 'Mensaje de éxito'
    },
    error: {
      bgColor: colors.notifications.error.background,
      borderColor: colors.notifications.error.border,
      textColor: colors.notifications.error.text,
      titleColor: colors.notifications.error.text,
      iconColor: colors.notifications.error.text,
      ComponenteIcono: IconoError,
      ariaLabel: 'Mensaje de error'
    },
    warning: {
      bgColor: colors.notifications.warning.background,
      borderColor: colors.notifications.warning.border,
      textColor: colors.notifications.warning.text,
      titleColor: colors.notifications.warning.text,
      iconColor: colors.notifications.warning.text,
      ComponenteIcono: IconoAdvertencia,
      ariaLabel: 'Mensaje de advertencia'
    },
    info: {
      bgColor: colors.notifications.info.background,
      borderColor: colors.notifications.info.border,
      textColor: colors.notifications.info.text,
      titleColor: colors.notifications.info.text,
      iconColor: colors.notifications.info.text,
      ComponenteIcono: IconoInfo,
      ariaLabel: 'Mensaje informativo'
    }
  };

  const config = configuracionTipos[type] || configuracionTipos.info;
  const { ComponenteIcono } = config;

  return (
    <div 
      className={`
        alert-container flex items-start p-3 sm:p-4 rounded-lg border mb-4 shadow-lg
        transition-all duration-500 ease-in-out
        ${isExiting ? 'opacity-0 transform translate-x-full scale-95' : 'opacity-100 transform translate-x-0 scale-100'}
        relative w-full max-w-full text-sm
        overflow-hidden mx-auto
        backdrop-blur-sm
      `}
      style={{
        backgroundColor: config.bgColor,
        borderColor: config.borderColor,
        color: config.textColor
      }}
      role="alert"
      aria-live="polite"
      aria-label={config.ariaLabel}
    >
      {mostrarIcono && (
        <div 
          className="mr-2 sm:mr-3 mt-0.5 flex-shrink-0" 
          style={{ color: config.iconColor }}
          aria-hidden="true"
        >
          <ComponenteIcono size="md" />
        </div>
      )}
      
      <div className="flex-1 min-w-0 overflow-hidden">
        {titulo && (
          <div 
            className="alert-title font-semibold mb-1 text-sm sm:text-base"
            style={{ color: config.titleColor }}
          >
            {titulo}
          </div>
        )}
        
        <div 
          className="alert-text-wrapper leading-5"
          style={{ color: config.textColor }}
        >
          {mensaje || children}
        </div>
      </div>
      
      {dismissible && (
        <button
          type="button"
          onClick={manejarCierre}
          className={`
            ml-1 sm:ml-2 flex-shrink-0 w-6 h-6 sm:w-7 sm:h-7 
            flex items-center justify-center
            rounded-full transition-all duration-200
            hover:bg-black/10 dark:hover:bg-white/20
            hover:scale-110 active:scale-95
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-current
            focus:ring-offset-transparent
          `}
          style={{ color: config.iconColor }}
          aria-label="Cerrar mensaje"
          title="Cerrar"
        >
          <span className="text-lg sm:text-xl font-bold leading-none">×</span>
        </button>
      )}
    </div>
  );
};

export default AlertMessage;