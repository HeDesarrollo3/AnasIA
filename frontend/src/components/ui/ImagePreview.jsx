import React, { useState, useEffect } from 'react';
import { colors } from '../../config/colors';
import { DILUTION_OPTIONS } from '../../services/utils/constants';

/**
 * Componente para mostrar vista previa de imágenes seleccionadas
 * Incluye selector de dilución para cada imagen
 */
const ImagePreview = ({ files, onRemove, onDilutionChange, className = "" }) => {
  // Estado local para las diluciones de cada imagen
  const [dilutions, setDilutions] = useState({});

  // Inicializar diluciones con valor por defecto
  useEffect(() => {
    if (files && files.length > 0) {
      const initialDilutions = {};
      files.forEach((file, index) => {
        // Mantener diluciones existentes o usar valor por defecto
        initialDilutions[index] = dilutions[index] || '80';
      });
      setDilutions(initialDilutions);
      
      // Notificar al componente padre
      if (onDilutionChange) {
        onDilutionChange(initialDilutions);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files, onDilutionChange]);

  const handleDilutionChange = (index, dilution) => {
    const newDilutions = {
      ...dilutions,
      [index]: dilution
    };
    setDilutions(newDilutions);
    
    // Notificar al componente padre
    if (onDilutionChange) {
      onDilutionChange(newDilutions);
    }
  };

  if (!files || files.length === 0) {
    return null;
  }

  const handleRemoveFile = (index) => {
    if (onRemove) {
      onRemove(index);
    }
  };

  return (
    <div className={`mt-6 ${className}`}>
      <h3 
        className="text-lg font-semibold mb-4"
        style={{ color: colors.primary.red }}
      >
        Imágenes seleccionadas
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {files.map((file, index) => (
          <div key={index} className="relative border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow">
            <div className="aspect-square bg-gray-100 rounded-md mb-2 overflow-hidden">
              <img
                src={URL.createObjectURL(file)}
                alt={file.name}
                className="w-full h-full object-cover"
                onLoad={() => {
                  // Liberar la URL del objeto cuando la imagen se carga
                  // En un caso real, podrías manejar esto de manera más eficiente
                }}
              />
            </div>
            
            <div className="text-center mb-3">
              <p className="text-sm text-gray-700 truncate font-medium" title={file.name}>
                {file.name}
              </p>
              <p className="text-xs text-gray-500">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            
            {/* Selector de Dilución */}
            <div className="border-t pt-3">
              <label className="block text-xs font-medium text-gray-700 mb-2">
                Dilución de la muestra
              </label>
              <div className="grid grid-cols-2 gap-2">
                {DILUTION_OPTIONS.map(option => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleDilutionChange(index, option.value)}
                    className={`px-2 py-1.5 text-xs font-medium rounded-md transition-all ${
                      dilutions[index] === option.value
                        ? 'text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    style={{
                      backgroundColor: dilutions[index] === option.value ? colors.primary.red : undefined
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Botón para remover */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveFile(index);
              }}
              className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors shadow-md"
              title="Eliminar imagen"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImagePreview;
