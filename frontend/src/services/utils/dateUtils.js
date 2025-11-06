/**
 * Utilidades para formateo de fechas
 * Funciones reutilizables para manejar fechas en toda la aplicación
 */

/**
 * Ajusta una fecha UTC a la zona horaria de Colombia (UTC-5)
 * @param {Date} date - Objeto Date a ajustar
 * @returns {Date} Fecha ajustada
 */
const ajustarZonaHoraria = (date) => {
  // Ajustar 5 horas para Colombia (UTC-5)
  date.setHours(date.getHours() + 5);
  return date;
};

/**
 * Formatea una fecha del backend al formato del frontend
 * @param {string|Date} fecha - Fecha a formatear
 * @returns {string} Fecha formateada como "DD/MM/YYYY HH:mm" o "N/A"
 */
export const formatearFecha = (fecha) => {
  if (!fecha) return 'N/A';
  
  try {
    const date = new Date(fecha);
    
    // Verificar que la fecha es válida
    if (isNaN(date.getTime())) return 'N/A';
    
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  } catch (error) {
    return 'N/A';
  }
};

/**
 * Formatea una fecha del backend al formato solo fecha
 * Ajusta automáticamente la zona horaria para fechas sin hora (como birthDate)
 * @param {string|Date} fecha - Fecha a formatear
 * @returns {string} Fecha formateada como "DD/MM/YYYY" o "N/A"
 */
export const formatearSoloFecha = (fecha) => {
  if (!fecha) return 'N/A';
  
  try {
    const date = ajustarZonaHoraria(new Date(fecha));
    
    // Verificar que la fecha es válida
    if (isNaN(date.getTime())) return 'N/A';
    
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    
    return `${day}/${month}/${year}`;
  } catch (error) {
    return 'N/A';
  }
};

/**
 * Obtiene la fecha y hora actual en formato DD/MM/YYYY HH:mm
 * @returns {string} Fecha actual formateada
 */
export const obtenerFechaHoraActual = () => {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

/**
 * Calcula el tiempo transcurrido desde una fecha
 * @param {string|Date} fecha - Fecha inicial
 * @returns {string} Tiempo transcurrido en formato legible
 */
export const tiempoTranscurrido = (fecha) => {
  if (!fecha) return 'Nunca';
  
  try {
    const date = new Date(fecha);
    const ahora = new Date();
    const diferencia = ahora - date;
    
    const minutos = Math.floor(diferencia / 60000);
    const horas = Math.floor(minutos / 60);
    const dias = Math.floor(horas / 24);
    
    if (dias > 0) return `Hace ${dias} día${dias > 1 ? 's' : ''}`;
    if (horas > 0) return `Hace ${horas} hora${horas > 1 ? 's' : ''}`;
    if (minutos > 0) return `Hace ${minutos} minuto${minutos > 1 ? 's' : ''}`;
    
    return 'Hace un momento';
  } catch (error) {
    return 'N/A';
  }
};
