import React from 'react';
import Badge from './Badge';

/**
 * Componente reutilizable para mostrar el tipo de prueba (pattern) y el resultado
 * Muestra el patrón arriba y el resultado debajo
 * Si no hay resultado disponible, muestra información del conteo de predicciones
 * 
 * @param {string} pattern - Tipo de patrón: "Citoplasmático", "Negativo", "Mitótico", "Nuclear", etc.
 * @param {string} result - Resultado del examen (POSITIVO/NEGATIVO/N/A/Pendiente de verificación)
 * @param {number} confidence - Nivel de confianza (0-100)
 */
const ResultWithPattern = ({ pattern, result, confidence = 0 }) => {
  // Determinar tipo de badge según el resultado
  let badgeType;
  let badgeText;
  
  if (result === 'Pendiente de verificación') {
    badgeType = 'warning';
    badgeText = result;
  } else if (!result || result === 'N/A') {
    badgeType = 'info';
    badgeText = 'N/A';
  } else if (result === 'POSITIVO') {
    badgeType = confidence >= 95 ? 'success' : 'warning';
    badgeText = result;
  } else if (result === 'NEGATIVO') {
    badgeType = 'danger';
    badgeText = result;
  } else {
    badgeType = 'info';
    badgeText = result;
  }

  return (
    <div className="flex flex-col items-center space-y-1">
      <div className="text-xs font-medium text-gray-700">
        {pattern || 'Sin información'}
      </div>
      <Badge type={badgeType}>
        {badgeText}
      </Badge>
    </div>
  );
};

export default ResultWithPattern;
