import React from 'react';
import { colors } from '../../config/colors';
import Badge from './Badge';
import { getResultBadgeType, getResultBadgeText } from '../../services/utils/examUtils';

/**
 * Componente para mostrar badge de resultado de examen
 * Centraliza la lógica de determinación de tipo y texto del badge
 */
const ExamResultBadge = ({ result, confidence }) => {
  const badgeType = getResultBadgeType(result, confidence);
  const badgeText = getResultBadgeText(result, confidence);

  return (
    <Badge type={badgeType}>
      {badgeText}
    </Badge>
  );
};

export default ExamResultBadge;