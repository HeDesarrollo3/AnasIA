import React from 'react';
import { colors } from '../../config/colors';

/**
 * Componente de Select reutilizable con icono y validación
 * Diseño moderno usado en formularios, modales y otras interfaces
 * 
 * Características:
 * - Icono opcional a la izquierda
 * - Validación visual con mensajes de error
 * - Flecha personalizada de dropdown
 * - Estilos consistentes en toda la aplicación
 * - Soporte para opciones como strings o objetos {value, label}
 */
const ModalSelect = ({ 
  icon: Icon, 
  label, 
  error, 
  options = [],
  placeholder = 'Seleccione una opción',
  className = '',
  ...props 
}) => {
  const hasError = error && error.trim() !== '';
  
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-sm font-medium" style={{ color: colors.text.primary }}>
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10">
            <Icon size={18} style={{ color: hasError ? colors.state.error : colors.text.secondary }} />
          </div>
        )}
        <select
          className={`
            w-full ${Icon ? 'pl-10' : 'pl-4'} pr-4 py-2.5 rounded-lg border transition-all duration-200
            text-sm appearance-none cursor-pointer
            focus:outline-none focus:ring-2 focus:border-transparent
            ${hasError
              ? 'border-red-300'
              : 'border-gray-300'
            }
            ${props.disabled ? 'bg-gray-50 cursor-not-allowed' : ''}
          `}
          style={{
            color: colors.text.primary,
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='${encodeURIComponent(hasError ? colors.state.error : colors.primary.red)}'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 0.5rem center',
            backgroundSize: '1.5em 1.5em',
            '--tw-ring-color': hasError ? colors.state.error : colors.primary.red
          }}
          {...props}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option 
              key={typeof option === 'string' ? option : option.value} 
              value={typeof option === 'string' ? option : option.value}
            >
              {typeof option === 'string' ? option : option.label}
            </option>
          ))}
        </select>
      </div>
      {hasError && (
        <p className="text-xs text-red-600 mt-1 ml-1">{error}</p>
      )}
    </div>
  );
};

export default ModalSelect;
