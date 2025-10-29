import React, { forwardRef } from 'react';
import { customClasses } from '../../config/colors';

/**
 * Componente Select con label flotante estilo INMUNO-AI
 * Replica el comportamiento de InputField pero para selects
 */
const SelectField = forwardRef(({
  id,
  label,
  options = [],
  placeholder = 'Seleccione una opción',
  required = false,
  className = '',
  error,
  ...props
}, ref) => {
  const hasError = error && error.trim() !== '';
  
  return (
    <div className="form-group">
      <select
        ref={ref}
        id={id}
        className={`form-input ${customClasses.input} ${hasError ? 'border-red-500 focus:border-red-500' : ''} ${className}`}
        required={required}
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

SelectField.displayName = 'SelectField';

export default SelectField;
