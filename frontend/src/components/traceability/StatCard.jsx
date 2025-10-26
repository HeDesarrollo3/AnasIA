import React from 'react';
import { colors } from '../../config/colors';

/**
 * Componente reutilizable para tarjetas de estadísticas
 * @param {string} title - Título de la tarjeta
 * @param {number} value - Valor numérico a mostrar
 * @param {string} icon - Ícono SVG (opcional)
 * @param {string} color - Color principal de la tarjeta
 * @param {string} bgColor - Color de fondo
 */
const StatCard = ({ title, value, icon, color = colors.primary.red, bgColor = '#FFFFFF' }) => {
  return (
    <div 
      className="p-6 rounded-lg border transition-all duration-200 hover:shadow-md"
      style={{ 
        backgroundColor: bgColor,
        borderColor: '#E5E7EB'
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">
            {title}
          </p>
          <p 
            className="text-2xl font-bold"
            style={{ color }}
          >
            {value.toLocaleString()}
          </p>
        </div>
        {icon && (
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ 
              backgroundColor: color + '15',
              color: color
            }}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
