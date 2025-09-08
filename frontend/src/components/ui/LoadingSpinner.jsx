import React from 'react';

/**
 * Componente unificado para indicadores de carga
 * Elimina la duplicación de spinners en toda la app
 */
const LoadingSpinner = ({ 
  size = 'md', 
  color = 'white', 
  type = 'dots',
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5', 
    lg: 'h-8 w-8',
    xl: 'h-12 w-12'
  };

  const marginClasses = {
    sm: '-ml-1 mr-2',
    md: '-ml-1 mr-3',
    lg: '-ml-1 mr-4',
    xl: '-ml-2 mr-4'
  };

  if (type === 'circle') {
    // Spinner circular usado en páginas de carga
    const borderColor = color === 'white' ? 'border-white' : 'border-inmuno-red';
    
    return (
      <div 
        className={`animate-spin rounded-full border-b-2 ${borderColor} ${sizeClasses[size]} ${className}`}
      />
    );
  }

  // Spinner SVG detallado usado en botones
  return (
    <svg 
      className={`animate-spin ${sizeClasses[size]} ${marginClasses[size]} ${className}`}
      xmlns="http://www.w3.org/2000/svg" 
      fill="none" 
      viewBox="0 0 24 24"
    >
      <circle 
        className="opacity-25" 
        cx="12" 
        cy="12" 
        r="10" 
        stroke="currentColor" 
        strokeWidth="4"
      />
      <path 
        className="opacity-75" 
        fill="currentColor" 
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
};

/**
 * Wrapper para mostrar mensaje con spinner
 */
export const LoadingMessage = ({ message = 'Cargando...', size = 'lg' }) => (
  <div className="flex items-center justify-center p-8">
    <LoadingSpinner size={size} type="circle" color="primary" />
    <span className="ml-3 text-gray-600">{message}</span>
  </div>
);

export default LoadingSpinner;
