import React from 'react';
import { colors } from '../../config/colors';
import { ACMapping } from '../../config/classMapping';

/**
 * Selector simple que muestra todas las clases organizadas por categoría
 * Alternativa al selector jerárquico para el modal de corrección
 */
const SimpleClassSelector = ({
  value = '',
  onChange,
  disabled = false,
  label = 'Clasificación Corregida',
  placeholder = 'Mantener predicción original'
}) => {
  // Organizar todas las clases por categoría
  const classGroups = [
    {
      label: 'General',
      classes: ACMapping.GENERAL
    },
    {
      label: 'Nuclear Competente',
      classes: ACMapping.NUCLEAR_COMPETENTE
    },
    {
      label: 'Citoplasmático Competente',
      classes: ACMapping.CYTOPLASMIC_COMPETENTE
    },
    {
      label: 'Nucleolar Experto',
      classes: ACMapping.NUCLEOLAR_EXPERT
    },
    {
      label: 'Citoplasmático Granular Experto',
      classes: ACMapping.CYTOPLASMIC_SPECKLED_EXPERT
    },
    {
      label: 'Mitótico Experto',
      classes: ACMapping.MITOTIC_EXPERT
    }
  ];

  /**
   * Formatea el nombre de la clase
   * Siempre muestra solo el nombre, sin código AC (para todos los niveles)
   */
  const formatOption = (className, classInfo) => {
    // Usar el nombre formateado del classInfo o formatear el className
    const formattedName = classInfo.name || className
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
    
    // Siempre retornar solo el nombre, sin código AC
    return formattedName;
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="w-full border border-gray-300 rounded-md p-2.5 text-sm focus:outline-none focus:ring-2 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
        style={{
          '--tw-ring-color': colors.primary.red
        }}
      >
        <option value="">{placeholder}</option>
        
        {classGroups.map((group, groupIndex) => (
          <optgroup key={groupIndex} label={group.label}>
            {Object.entries(group.classes).map(([className, classInfo]) => (
              <option key={className} value={className}>
                {formatOption(className, classInfo)}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
};

export default SimpleClassSelector;
