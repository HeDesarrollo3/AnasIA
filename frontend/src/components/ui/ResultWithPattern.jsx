import React from 'react';
import Badge from './Badge';
import { getResultBadgeType, getResultBadgeText } from '../../services/utils/examUtils';

/**
 * Componente reutilizable para mostrar el tipo de prueba (pattern) y el resultado
 * Muestra el patrón arriba y el resultado debajo
 * 
 * @param {string} pattern - Tipo de patrón: "Citoplasmático", "Negativo", "Mitótico", "Nuclear"
 * @param {string} result - Resultado del examen (POSITIVO/NEGATIVO)
 * @param {number} confidence - Nivel de confianza (0-100)
 */
const ResultWithPattern = ({ pattern, result, confidence }) => {
  const badgeType = getResultBadgeType(result, confidence);
  const badgeText = getResultBadgeText(result, confidence);

  return (
    <div className="flex flex-col items-center space-y-1">
      <div className="text-xs font-medium text-gray-700">
        {pattern || 'N/A'}
      </div>
      <Badge type={badgeType}>
        {badgeText}
      </Badge>
    </div>
  );
};

export default ResultWithPattern;
