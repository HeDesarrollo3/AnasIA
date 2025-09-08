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
  const baseClasses = 'inline-flex items-center justify-center border-0 rounded-lg font-medium cursor-pointer transition-all duration-200 ease-in-out capitalize tracking-wider focus:outline-none focus:ring-2 focus:ring-inmuno-red focus:ring-opacity-50 min-h-[2.5rem] whitespace-nowrap overflow-hidden';
  
  const variantClasses = {
    primary: 'bg-inmuno-red text-white hover:bg-inmuno-red-hover hover:scale-105 transform transition-all duration-200 shadow-lg hover:shadow-xl',
    secondary: customClasses.button.secondary,
  };
  
  const sizeClasses = {
    small: 'py-1.5 px-4 text-sm',
    medium: 'py-2 px-8 text-base',
    large: 'py-3 px-12 text-lg',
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

  const buttonClasses = `
    ${baseClasses}
    ${variantClasses[variant] || variantClasses.primary}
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
      {loading ? (
        <div className="flex items-center justify-center">
          <LoadingSpinner 
            size={size === 'small' ? 'sm' : 'md'} 
            color="white" 
          />
          {typeof children === 'string' ? 'Cargando...' : children}
        </div>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
