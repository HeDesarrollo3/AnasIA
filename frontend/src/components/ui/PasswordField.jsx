import React, { useState, forwardRef } from 'react';
import { customClasses, colors } from '../../config/colors';
import { Icon } from '../Icons/icons';

/**
 * Componente PasswordField con toggle de visibilidad integrado
 * Mantiene el estilo consistente con InputField pero con funcionalidad de contraseña
 */
const PasswordField = forwardRef(({
  id,
  placeholder,
  label,
  required = false,
  className = '',
  error,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  
  const hasError = error && error.trim() !== '';

  return (
    <div className="form-group relative">
      <input
        ref={ref}
        type={showPassword ? 'text' : 'password'}
        id={id}
        className={`form-input ${customClasses.input} pr-12 ${hasError ? 'border-red-500 focus:border-red-500' : ''} ${className}`}
        style={{ paddingRight: '3rem' }}
        placeholder={placeholder}
        required={required}
        {...props}
      />
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      
      {/* Botón para mostrar/ocultar contraseña */}
      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        className="absolute right-3 p-1 rounded transition-colors duration-200 focus:outline-none"
        style={{
          color: colors.primary.red,
          zIndex: 10,
          top: '1rem',
          transform: 'translateY(0)'
        }}
        onMouseEnter={(e) => {
          e.target.style.color = colors.primary.redLight;
        }}
        onMouseLeave={(e) => {
          e.target.style.color = colors.primary.red;
        }}
        tabIndex={-1}
        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        {showPassword ? (
          <Icon name="eyeOff" size="md" />
        ) : (
          <Icon name="eye" size="md" />
        )}
      </button>
      
      {/* Reservar espacio para el error, siempre presente pero invisible si no hay error */}
      <div className="mt-1">
        {hasError && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
});

PasswordField.displayName = 'PasswordField';

export default PasswordField;
