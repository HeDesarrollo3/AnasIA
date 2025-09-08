import React, { forwardRef } from 'react';
import { customClasses } from '../../config/colors';

/**
 * Componente Input con label flotante estilo INMUNO-AI
 * Replica exactamente el comportamiento del template original
 */
const InputField = forwardRef(({
  id,
  type = 'text',
  placeholder,
  label,
  required = false,
  className = '',
  error,
  children, // catch children if passed
  ...props
}, ref) => {
  if (children) {
    console.warn('InputField does not support children. Any children passed will be ignored.');
  }
  
  const hasError = error && error.trim() !== '';
  
  return (
    <div className="form-group">
      <input
        ref={ref}
        type={type}
        id={id}
        className={`form-input ${customClasses.input} ${hasError ? 'border-red-500 focus:border-red-500' : ''} ${className}`}
        placeholder={placeholder}
        required={required}
        {...props}
      />
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      {/* Reservar espacio para el error, siempre presente pero invisible si no hay error */}
      <div className="mt-1 h-1">
        {hasError && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
});

InputField.displayName = 'InputField';

export default InputField;
