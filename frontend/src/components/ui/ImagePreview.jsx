import React from 'react';
import { colors } from '../../config/colors';

/**
 * Componente para mostrar vista previa de imágenes seleccionadas
 */
const ImagePreview = ({ files, onRemove, className = "" }) => {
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
          <div key={index} className="relative border border-gray-200 rounded-lg p-2">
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
            
            <div className="text-center">
              <p className="text-sm text-gray-700 truncate" title={file.name}>
                {file.name}
              </p>
              <p className="text-xs text-gray-500">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            
            {/* Botón para remover */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveFile(index);
              }}
              className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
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
