import React from 'react';

/**
 * Componente Checkbox personalizado con estilos INMUNO-AI
 */
const Checkbox = ({ 
  id,
  label,
  checked = false,
  onChange,
  className = '',
  ...props 
}) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 accent-inmuno-red focus:ring-2 focus:ring-inmuno-red focus:ring-opacity-50 rounded border-2 border-gray-300 transition-colors duration-200"
        {...props}
      />
      <label 
        htmlFor={id} 
        className="text-inmuno-gray cursor-pointer select-none text-sm font-medium hover:text-inmuno-red transition-colors duration-200"
      >
        {label}
      </label>
    </div>
  );
};

export default Checkbox;
