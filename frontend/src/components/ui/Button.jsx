import React from 'react';
import { customClasses } from '../../config/colors';
import LoadingSpinner from './LoadingSpinner';

/**
 * Componente Button reutilizable con variantes
 * Mantiene la consistencia visual de INMUNO-AI
 */
const Button = ({ 
  children,
  type = 'button',
  variant = 'primary',
  size = 'medium',
  width = 'auto',
  disabled = false,
  loading = false,
  onClick,
  className = '',
  ...props 
}) => {
  const baseClasses = 'inline-flex items-center justify-center border-0 font-medium cursor-pointer transition-all duration-200 ease-in-out capitalize tracking-wider focus:outline-none focus:ring-2 focus:ring-inmuno-red focus:ring-opacity-50 min-h-[2.5rem] whitespace-nowrap overflow-hidden';
  
  // Clases específicas para tamaño table
  const getVariantClasses = (variant, size) => {
    if (size === 'table') {
      return {
        primary: 'bg-inmuno-red text-white hover:bg-inmuno-red-hover rounded-md transition-colors',
        secondary: 'border border-inmuno-red bg-white text-inmuno-red hover:bg-inmuno-red hover:text-white rounded-md transition-colors',
        verified: 'bg-emerald-600 text-white hover:bg-emerald-700 rounded-md transition-colors',
      }[variant] || 'bg-inmuno-red text-white hover:bg-inmuno-red-hover rounded-md transition-colors';
    }

    // Para botones secondary, si están deshabilitados mostrar estilo "hover" más tenue
    if (variant === 'secondary' && (disabled || loading)) {
      return 'bg-inmuno-red text-white border-inmuno-red rounded-lg';
    }

    return {
      primary: 'bg-inmuno-red text-white hover:bg-inmuno-red-hover hover:scale-105 transform transition-all duration-200 shadow-lg hover:shadow-xl rounded-lg',
      secondary: customClasses.button.secondary + ' rounded-lg',
      verified: 'bg-emerald-600 text-white hover:bg-emerald-700 hover:scale-105 transform transition-all duration-200 shadow-lg hover:shadow-xl rounded-lg',
    }[variant] || 'bg-inmuno-red text-white hover:bg-inmuno-red-hover hover:scale-105 transform transition-all duration-200 shadow-lg hover:shadow-xl rounded-lg';
  };
  
  const sizeClasses = {
    small: 'py-1 px-3 text-xs',
    medium: 'py-2 px-8 text-base',
    large: 'py-3 px-12 text-lg',
    table: 'py-1 px-3 text-xs rounded-md transition-colors',
  };
  
  const widthClasses = {
    auto: 'w-auto',
    full: 'w-full',
    '3/5': 'w-3/5',
    '1/2': 'w-1/2',
    '2/3': 'w-2/3',
  };
  
  const disabledClasses = (disabled || loading)
    ? 'opacity-50 cursor-not-allowed hover:transform-none hover:shadow-none'
    : '';

  const variantClass = getVariantClasses(variant, size);
  const baseClass = size === 'table' ? 'inline-flex items-center justify-center font-medium cursor-pointer capitalize tracking-wider focus:outline-none focus:ring-2 focus:ring-inmuno-red focus:ring-opacity-50 whitespace-nowrap overflow-hidden' : baseClasses;

  const buttonClasses = `
    ${baseClass}
    ${variantClass}
    ${sizeClasses[size]}
    ${widthClasses[width]}
    ${disabledClasses}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  return (
    <button
      type={type}
      className={buttonClasses}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      <div className="flex items-center justify-center min-w-full">
        {loading ? (
          <div className="flex items-center justify-center">
            <LoadingSpinner 
              size={size === 'small' ? 'sm' : 'md'} 
              color="white" 
            />
            <span className="sr-only">Cargando...</span>
          </div>
        ) : (
          children
        )}
      </div>
    </button>
  );
};

export default Button;
