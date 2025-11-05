import React from 'react';
import Badge from './Badge';
import { getConfidenceBadgeType, formatConfidenceText } from '../../config/confidenceConfig';

/**
 * Componente para mostrar badge de resultado de examen
 * Centraliza la lógica de determinación de tipo y texto del badge
 * Ahora basado en nivel de confianza
 */
const ExamResultBadge = ({ result, confidence }) => {
  const badgeType = getConfidenceBadgeType(confidence);
  const badgeText = formatConfidenceText(confidence);

  return (
    <Badge type={badgeType}>
      {badgeText}
    </Badge>
  );
};

export default ExamResultBadge;