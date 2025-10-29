import React from 'react';
import { colors } from '../../config/colors';

/**
 * Componente SearchInput reutilizable
 * Usado en búsquedas y filtros a través de toda la aplicación
 * Mantiene estilos consistentes con las demás interfaces
 */
const SearchInput = ({ 
  id,
  name,
  label,
  placeholder = '',
  value,
  onChange,
  type = 'text',
  disabled = false,
  className = ''
}) => {
  return (
    <div className={className}>
      {label && (
        <label 
          htmlFor={id} 
          className="block text-sm text-gray-600 mb-1"
        >
          {label}
        </label>
      )}
      <input
        type={type}
        id={id}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="w-full border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:border-transparent"
        style={{ 
          '--tw-ring-color': colors.primary.red 
        }}
      />
    </div>
  );
};

export default SearchInput;
