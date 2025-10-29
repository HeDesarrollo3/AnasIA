/**
 * Normaliza un texto removiendo tildes y diacríticos
 * @param {string} text - Texto a normalizar
 * @returns {string} Texto normalizado sin tildes
 */
export const removeAccents = (text) => {
  if (!text || typeof text !== 'string') return '';
  
  return text
    .normalize('NFD') // Descompone los caracteres con tildes
    .replace(/[\u0300-\u036f]/g, '') // Remueve los diacríticos
    .toLowerCase();
};

/**
 * Compara dos strings ignorando tildes y mayúsculas
 * @param {string} str1 - Primer string
 * @param {string} str2 - Segundo string
 * @returns {boolean} True si coinciden (sin tildes ni mayúsculas)
 */
export const compareIgnoringAccents = (str1, str2) => {
  return removeAccents(str1) === removeAccents(str2);
};

/**
 * Verifica si un texto contiene otro, ignorando tildes y mayúsculas
 * @param {string} text - Texto donde buscar
 * @param {string} search - Texto a buscar
 * @returns {boolean} True si el texto contiene la búsqueda
 */
export const includesIgnoringAccents = (text, search) => {
  if (!text || !search) return false;
  return removeAccents(text).includes(removeAccents(search));
};
