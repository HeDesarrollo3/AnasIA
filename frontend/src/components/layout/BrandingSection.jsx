import React from 'react';
import Logo from '../ui/Logo';

/**
 * Componente de Branding para mostrar en el lado derecho
 * Contiene el logo de Higuera centrado
 */
const BrandingSection = () => {
  return (
    <div className="flex justify-center items-center h-full">
      <Logo 
        type="higuera" 
        size="responsive" 
        alt="Logo Higuera"
        className="object-contain"
      />
    </div>
  );
};

export default BrandingSection;
