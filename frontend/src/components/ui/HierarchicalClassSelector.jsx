import React, { useState, useEffect } from 'react';
import { colors } from '../../config/colors';
import {
  ACMapping,
  ClassificationLevel,
  formatPredictionWithAC,
} from '../../config/classMapping';

/**
 * Selector jerárquico en cascada para clasificación ICAP
 * 
 * Muestra TODAS las clases del classMapping.js organizadas por:
 * 1. Nivel de competencia (General/Competente/Experto)
 * 2. Categoría (según el nivel seleccionado)
 * 3. Clase específica con código AC
 * 
 * Props:
 * - value: Valor actual seleccionado (nombre de la clase)
 * - onChange: Callback cuando cambia la selección
 * - disabled: Si el selector está deshabilitado
 * - label: Label del selector
 * - placeholder: Texto por defecto
 */
const HierarchicalClassSelector = ({
  value = '',
  onChange,
  disabled = false,
  label = 'Clasificación',
  placeholder = 'Seleccione una clasificación'
}) => {
  const [selectedLevel, setSelectedLevel] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedClass, setSelectedClass] = useState(value);

  const [availableCategories, setAvailableCategories] = useState([]);
  const [availableClasses, setAvailableClasses] = useState([]);

  // Mapeo de categorías por nivel
  const LEVEL_CATEGORIES = {
    [ClassificationLevel.GENERAL]: [
      { key: 'GENERAL', label: 'Clases Generales', mapping: ACMapping.GENERAL }
    ],
    [ClassificationLevel.COMPETENTE]: [
      { key: 'NUCLEAR_COMPETENTE', label: 'Nuclear', mapping: ACMapping.NUCLEAR_COMPETENTE },
      { key: 'CYTOPLASMIC_COMPETENTE', label: 'Citoplasmatico', mapping: ACMapping.CYTOPLASMIC_COMPETENTE }
    ],
    [ClassificationLevel.EXPERTO]: [
      { key: 'NUCLEOLAR_EXPERT', label: 'Nucleolar', mapping: ACMapping.NUCLEOLAR_EXPERT },
      { key: 'CYTOPLASMIC_SPECKLED_EXPERT', label: 'Citoplasmatico Granular', mapping: ACMapping.CYTOPLASMIC_SPECKLED_EXPERT },
      { key: 'MITOTIC_EXPERT', label: 'Mitotico', mapping: ACMapping.MITOTIC_EXPERT }
    ]
  };

  /**
   * Inicializar valores cuando cambia el prop value
   */
  useEffect(() => {
    if (value && value.trim() !== '') {
      detectLevelAndCategory(value);
    } else {
      resetSelection();
    }
  }, [value]);

  /**
   * Detectar nivel y categoría desde una clase seleccionada
   */
  const detectLevelAndCategory = (className) => {
    if (!className) return;

    const upperClassName = className.toUpperCase();

    // Buscar en todos los niveles y categorías
    for (const [levelKey, categories] of Object.entries(LEVEL_CATEGORIES)) {
      for (const category of categories) {
        if (category.mapping[upperClassName]) {
          setSelectedLevel(levelKey);
          setSelectedCategory(category.key);
          setSelectedClass(className);
          setAvailableCategories(categories);
          loadClassesForCategory(category.key, levelKey);
          return;
        }
      }
    }
  };

  /**
   * Resetear toda la selección
   */
  const resetSelection = () => {
    setSelectedLevel('');
    setSelectedCategory('');
    setSelectedClass('');
    setAvailableCategories([]);
    setAvailableClasses([]);
  };

  /**
   * Cargar clases disponibles para una categoría
   */
  const loadClassesForCategory = (categoryKey, level) => {
    const categories = LEVEL_CATEGORIES[level];
    const category = categories?.find(cat => cat.key === categoryKey);
    
    if (!category) {
      setAvailableClasses([]);
      return;
    }

    const classes = Object.keys(category.mapping).map(key => ({
      key,
      ...category.mapping[key]
    }));

    setAvailableClasses(classes);
  };

  /**
   * Handler para cambio de nivel
   */
  const handleLevelChange = (e) => {
    const level = e.target.value;
    setSelectedLevel(level);
    setSelectedCategory('');
    setSelectedClass('');
    setAvailableClasses([]);

    if (level) {
      setAvailableCategories(LEVEL_CATEGORIES[level] || []);
    } else {
      setAvailableCategories([]);
    }

    // Notificar cambio (valor vacío)
    if (onChange) {
      onChange({ target: { value: '' } });
    }
  };

  /**
   * Handler para cambio de categoría
   */
  const handleCategoryChange = (e) => {
    const category = e.target.value;
    setSelectedCategory(category);
    setSelectedClass('');

    if (category && selectedLevel) {
      loadClassesForCategory(category, selectedLevel);
    } else {
      setAvailableClasses([]);
    }

    // Notificar cambio (valor vacío)
    if (onChange) {
      onChange({ target: { value: '' } });
    }
  };

  /**
   * Handler para cambio de clase específica
   */
  const handleClassChange = (e) => {
    const className = e.target.value;
    setSelectedClass(className);

    // Notificar cambio al componente padre
    if (onChange) {
      onChange({ target: { value: className } });
    }
  };

  return (
    <div className="space-y-4">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}

      {/* Paso 1: Seleccionar Nivel */}
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          1. Nivel de Competencia
        </label>
        <select
          value={selectedLevel}
          onChange={handleLevelChange}
          disabled={disabled}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          style={{
            '--tw-ring-color': colors.primary.red
          }}
        >
          <option value="">Seleccione nivel...</option>
          <option value={ClassificationLevel.GENERAL}>General</option>
          <option value={ClassificationLevel.COMPETENTE}>Competente</option>
          <option value={ClassificationLevel.EXPERTO}>Experto</option>
        </select>
      </div>

      {/* Paso 2: Seleccionar Categoría */}
      {selectedLevel && availableCategories.length > 0 && (
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            2. Categoría
          </label>
          <select
            value={selectedCategory}
            onChange={handleCategoryChange}
            disabled={disabled}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            style={{
              '--tw-ring-color': colors.primary.red
            }}
          >
            <option value="">Seleccione categoría...</option>
            {availableCategories.map(cat => (
              <option key={cat.key} value={cat.key}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Paso 3: Seleccionar Clase Específica */}
      {selectedCategory && availableClasses.length > 0 && (
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            3. Clase Específica
          </label>
          <select
            value={selectedClass}
            onChange={handleClassChange}
            disabled={disabled}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            style={{
              '--tw-ring-color': colors.primary.red
            }}
          >
            <option value="">{placeholder}</option>
            {availableClasses.map(cls => (
              <option key={cls.key} value={cls.key}>
                {/* Siempre mostrar solo el nombre, sin código AC */}
                {cls.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Mostrar selección actual */}
      {selectedClass && (
        <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-xs text-gray-500 mb-1">Selección actual:</p>
          <p className="text-sm font-medium" style={{ color: colors.primary.red }}>
            {formatPredictionWithAC(selectedLevel, selectedClass)}
          </p>
        </div>
      )}
    </div>
  );
};

export default HierarchicalClassSelector;
