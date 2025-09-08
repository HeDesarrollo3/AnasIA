import React from 'react';
import Logo from '../ui/Logo';

/**
 * Header del formulario de login con logo y títulos
 * Replica exactamente la estructura del template original
 */
const LoginHeader = () => {
  return (
    <>
      {/* Logo INMUNOAI en la esquina superior izquierda */}
      <div className="absolute top-0 left-0 -mt-4 -ml-2">
        <Logo 
          type="inmuno" 
          size="medium" 
          alt="INMUNO-AI Logo"
        />
      </div>
      
      {/* Títulos de bienvenida */}
      <div className="max-w-sm w-full pl-8 ml-20 mt-12">
        <h1 className="mb-1 text-5xl md:text-5xl text-3xl text-inmuno-gray font-bold text-justify">
          Bienvenido a
        </h1>
        <h2 className="text-5xl md:text-5xl text-4xl text-inmuno-red font-bold mb-6 text-justify">
          INMUNO-AI
        </h2>
        <p className="text-inmuno-light-gray text-lg md:text-[1rem] text-base mb-10 font-semibold leading-relaxed text-left">
          Por favor inicie sesión en su cuenta completando este formulario:
        </p>
      </div>
    </>
  );
};

export default LoginHeader;
