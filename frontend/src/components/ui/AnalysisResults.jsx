import React, { useState } from 'react';
import { colors } from '../../config/colors';
import Badge from './Badge';
import Button from './Button';
import CompareImageModal from './CompareImageModal';
import { getConfidenceBadgeType, formatConfidenceText } from '../../config/confidenceConfig';

/**
 * Componente para mostrar los resultados del análisis de imágenes
 * Muestra las imágenes analizadas con sus predicciones y confianza
 */
const AnalysisResults = ({ results, type, className = "" }) => {
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [hoveredImageIndex, setHoveredImageIndex] = useState(null);

  if (!results || results.length === 0) {
    return null;
  }

  const handleCompare = (result) => {
    setSelectedImage(result);
    setShowCompareModal(true);
  };

  return (
    <>
      <div className={className}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((result, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
              <div 
                className="aspect-square bg-gray-100 rounded-md mb-3 overflow-hidden relative"
                onMouseEnter={() => setHoveredImageIndex(index)}
                onMouseLeave={() => setHoveredImageIndex(null)}
              >
                <img
                  src={result.imageUrl}
                  alt={`Resultado ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                {/* Botón Comparar al pasar el cursor */}
                {hoveredImageIndex === index && (
                  <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center transition-opacity">
                    <Button
                      variant="primary"
                      onClick={() => handleCompare(result)}
                      className="shadow-lg"
                    >
                      Comparar
                    </Button>
                  </div>
                )}
              </div>
            
            <div className="text-center">
              <h4 className="font-semibold text-gray-800 mb-2 text-sm">
                {result.fileName}
              </h4>
              
              <div className="mb-2">
                <Badge type={getConfidenceBadgeType(result.confidence)}>
                  {formatConfidenceText(result.confidence)}
                </Badge>
              </div>
              
              {result.formattedPattern && (
                <p className="text-sm text-gray-600">
                  Patrón: {result.formattedPattern}
                </p>
              )}
              
              {result.details && (
                <p className="text-sm text-gray-500 mt-1">
                  {result.details}
                </p>
              )}
            </div>
          </div>
        ))}
        </div>
      </div>

      {/* Modal de comparación */}
      <CompareImageModal
        isOpen={showCompareModal}
        onClose={() => setShowCompareModal(false)}
        selectedImage={selectedImage}
      />
    </>
  );
};

export default AnalysisResults;
