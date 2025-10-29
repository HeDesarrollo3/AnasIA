import React from 'react';
import { colors } from '../../config/colors';

/**
 * Componente SearchSelect reutilizable
 * Usado en filtros y selects de búsqueda a través de toda la aplicación
 * Mantiene estilos consistentes con las demás interfaces
 */
const SearchSelect = ({ 
  id,
  name,
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Seleccione una opción',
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
      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="w-full border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:border-transparent"
        style={{ 
          '--tw-ring-color': colors.primary.red 
        }}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option, index) => (
          <option 
            key={index} 
            value={typeof option === 'string' ? option : option.value}
          >
            {typeof option === 'string' ? option : option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default SearchSelect;
