import React from 'react';
import logoInmuno from '../../assets/logo_INMUNOAI.png';
import logoHiguera from '../../assets/Logo_Higuera_Blanco.png';

/**
 * Componente Logo reutilizable para diferentes contextos
 */
const Logo = ({ 
  type = 'inmuno', 
  size = 'medium',
  className = '',
  alt,
  ...props 
}) => {
  const logos = {
    inmuno: logoInmuno,
    higuera: logoHiguera,
  };
  
  const sizeClasses = {
    small: 'h-20',
    medium: 'h-40',
    large: 'h-60',
    responsive: 'max-w-lg w-5/5', // Para el logo de Higuera en el lado derecho
  };
  
  const altTexts = {
    inmuno: 'INMUNO-AI Logo',
    higuera: 'Logo Higuera',
  };

  return (
    <img
      src={logos[type]}
      alt={alt || altTexts[type]}
      className={`${sizeClasses[size]} ${className}`}
      {...props}
    />
  );
};

export default Logo;
