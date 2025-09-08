import { useContext } from 'react';
import NotificationContext from '../context/NotificationContext';

/**
 * Hook personalizado para usar el contexto de notificaciones
 * 
 * @returns {Object} API completa de notificaciones
 */
export default function useNotificaciones() {
  const context = useContext(NotificationContext);
  
  if (!context) {
    throw new Error('useNotificaciones debe ser usado dentro de NotificationProvider');
  }
  
  return context;
}
