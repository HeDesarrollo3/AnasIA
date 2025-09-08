import React from 'react';
import { customClasses } from '../../config/colors';

/**
 * Layout principal para páginas de autenticación
 * Divide la pantalla en dos secciones: formulario y branding
 */
const AuthLayout = ({ children, brandingContent }) => {
  return (
    <div className="font-sans h-screen overflow-hidden">
      <div className={customClasses.container.main}>
        {/* Sección Izquierda - Contenido del formulario */}
        <div className={customClasses.container.form}>
          {children}
        </div>
        
        {/* Sección Derecha - Branding */}
        <div className={customClasses.container.brand}>
          {brandingContent}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
