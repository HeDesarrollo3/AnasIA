import React, { useState, useEffect } from 'react';
import { colors } from '../../config/colors';
import axiosClient from '../../config/axios';

/**
 * Componente para mostrar imágenes de predicción con manejo de errores
 * 
 * La API retorna imageUrl completa, este componente solo la consume.
 * 
 * Características:
 * - Carga de imágenes con autenticación JWT
 * - Manejo de errores con placeholder
 * - Estado de carga con spinner
 * - Conversión a blob para manejar autenticación
 * 
 * @param {string} imageUrl - URL completa retornada por la API
 * @param {string} imagePath - Nombre del archivo (para fallback y display)
 * @param {string} alt - Texto alternativo para la imagen
 * @param {string} className - Clases CSS adicionales
 * @param {boolean} showFilename - Si se muestra el nombre del archivo debajo de la imagen
 */
const PredictionImage = ({ 
  imageUrl,
  imagePath,
  alt = 'Imagen de predicción',
  className = '',
  showFilename = false 
}) => {
  const [blobUrl, setBlobUrl] = useState(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    // Limpiar URL anterior si existe
    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [blobUrl]);

  useEffect(() => {
    if (!imageUrl) {
      setImageError(true);
      return;
    }

    const loadImage = async () => {
      try {
        setImageLoaded(false);
        setImageError(false);

        const response = await axiosClient.get(imageUrl, {
          responseType: 'blob'
        });

        const objectUrl = URL.createObjectURL(response.data);
        setBlobUrl(objectUrl);
      } catch (error) {
        console.error('Error cargando imagen:', error);
        setImageError(true);
      }
    };

    loadImage();
  }, [imageUrl]);

  const filename = imagePath && (imagePath.includes('/') || imagePath.includes('\\'))
    ? imagePath.split(/[/\\]/).pop()
    : imagePath;

  if (!imageUrl || imageError) {
    return (
      <div className="flex flex-col h-full">
        <div 
          className={`bg-gray-100 rounded-lg flex flex-col items-center justify-center h-full ${className}`}
          style={{ borderColor: colors.border.light }}
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-8 w-8 text-gray-400 mb-2" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth="1.5" 
              d={imageError 
                ? "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                : "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              } 
            />
          </svg>
          <span className="text-gray-400 text-xs text-center px-2">
            {imageError ? 'Error al cargar' : 'Sin imagen'}
          </span>
        </div>
        {showFilename && filename && (
          <p 
            className="text-xs mt-1 truncate text-center"
            style={{ color: colors.text.secondary }}
            title={filename}
          >
            {filename}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div 
        className={`relative overflow-hidden rounded-lg border h-full ${className}`}
        style={{ borderColor: colors.border.light }}
      >
        {/* Spinner de carga */}
        {!imageLoaded && blobUrl && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: colors.primary.red }}></div>
          </div>
        )}

        {/* Imagen real */}
        {blobUrl && (
          <img
            src={blobUrl}
            alt={alt}
            className={`w-full h-full object-cover ${imageLoaded ? 'block' : 'hidden'}`}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
          />
        )}
      </div>

      {/* Mostrar nombre del archivo si se solicita */}
      {showFilename && filename && (
        <p 
          className="text-xs mt-1 truncate text-center"
          style={{ color: colors.text.secondary }}
          title={filename}
        >
          {filename}
        </p>
      )}
    </div>
  );
};

export default PredictionImage;
