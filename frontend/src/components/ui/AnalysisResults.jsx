import React from 'react';
import { colors } from '../../config/colors';
import Badge from './Badge';
import { getConfidenceBadgeType, formatConfidenceText } from '../../config/confidenceConfig';

/**
 * Componente para mostrar los resultados del análisis de imágenes
 * Muestra las imágenes analizadas con sus predicciones y confianza
 */
const AnalysisResults = ({ results, type, className = "" }) => {
  if (!results || results.length === 0) {
    return null;
  }

  return (
    <div className={`bg-white p-6 rounded-lg shadow-md ${className}`}>
      <div className="mb-6">
        <h2 
          className="text-xl font-semibold mb-2"
          style={{ color: colors.primary.red }}
        >
          Resultados del análisis
        </h2>
        <p className="text-gray-600 text-sm">
          Clasificación de patrones de {type}
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {results.map((result, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
            <div className="aspect-square bg-gray-100 rounded-md mb-3 overflow-hidden">
              <img
                src={result.imageUrl}
                alt={`Resultado ${index + 1}`}
                className="w-full h-full object-cover"
              />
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
  );
};

export default AnalysisResults;
