import React, { useState } from 'react';
import { colors } from '../../config/colors';
import Dropzone from '../ui/Dropzone';
import ImagePreview from '../ui/ImagePreview';
import AnalysisResults from '../ui/AnalysisResults';
import Button from '../ui/Button';
import useNotificaciones from '../../hooks/useNotificaciones';
import { predictImages } from '../../services/api/predictionService';

/**
 * Componente unificado para análisis de imágenes médicas
 * Reemplaza la duplicación entre DashboardAncas y DashboardAnas
 */
const AnalysisPage = ({ 
  title, 
  description, 
  analysisType,
  patterns = [] 
}) => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [analysisResults, setAnalysisResults] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [observations, setObservations] = useState('');
  const [analysisError, setAnalysisError] = useState(null);
  const { mostrarExito, mostrarInfo, mostrarError } = useNotificaciones();

  const handleFilesSelect = (files) => {
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const handleRemoveFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleClearFiles = () => {
    setSelectedFiles([]);
    setAnalysisResults([]);
    setShowResults(false);
    setObservations('');
    setAnalysisError(null);
  };

  const handleAnalyzeImages = async () => {
    if (selectedFiles.length === 0) return;

    setIsAnalyzing(true);
    setAnalysisError(null);
    
    try {
      const results = await predictImages(selectedFiles, analysisType);
      
      // Verificar si hay errores en algún resultado
      const errorsCount = results.filter(r => r.error).length;
      if (errorsCount > 0 && errorsCount < results.length) {
        mostrarInfo(
          `${results.length - errorsCount} imágenes procesadas correctamente. ${errorsCount} con errores.`,
          { titulo: 'Análisis Parcialmente Completado' }
        );
      } else if (errorsCount === 0) {
        mostrarExito('Análisis completado exitosamente', {
          titulo: 'Análisis Exitoso'
        });
      }
      
      setAnalysisResults(results);
      setShowResults(true);
    } catch (error) {
      console.error('Error en análisis:', error);
      setAnalysisError(error.message || 'Error al procesar las imágenes');
      mostrarError('Error al conectar con el servicio de análisis', {
        titulo: 'Error de Conexión'
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleConfirmResults = () => {
    // TODO: Implementar lógica para confirmar resultados
    mostrarExito('Resultados confirmados exitosamente', {
      titulo: 'Confirmación Exitosa'
    });
    
    // Limpiar después de confirmar
    handleClearFiles();
  };

  const handleValidateLater = () => {
    // TODO: Implementar lógica para validar después
    mostrarInfo('Análisis guardado para validación posterior', {
      titulo: 'Guardado para Validación'
    });
    
    alert('Resultados guardados para validación posterior');
    handleClearFiles();
  };

  return (
    <div>
      <div className="mb-6">
        <h1 
          className="text-2xl font-bold text-left"
          style={{ color: colors.primary.red }}
        >
          {title}
        </h1>
        <p className="text-gray-600 mt-2 text-left">
          {description}
        </p>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <div className="mb-6">
          <h2 
            className="text-xl font-semibold mb-2 text-left"
            style={{ color: colors.primary.red }}
          >
            Cargar imágenes
          </h2>
          <p className="text-gray-600 text-sm text-left">
            Seleccione una o varias imágenes para analizar
          </p>
        </div>
        
        <Dropzone
          onFilesSelect={handleFilesSelect}
          acceptedFiles="image/*"
          multiple={true}
        />
        
        {analysisError && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Error en el análisis
                </h3>
                <p className="text-sm text-red-700 mt-1">
                  {analysisError}
                </p>
              </div>
            </div>
          </div>
        )}
        
        {selectedFiles.length > 0 && (
          <>
            <ImagePreview
              files={selectedFiles}
              onRemove={handleRemoveFile}
            />
            
            <div className="mt-6 flex justify-end space-x-3">
              <Button
                variant="secondary"
                onClick={handleClearFiles}
                disabled={isAnalyzing}
              >
                Limpiar
              </Button>
              
              <Button
                variant="primary"
                onClick={handleAnalyzeImages}
                disabled={isAnalyzing || selectedFiles.length === 0}
              >
                {isAnalyzing ? 'Analizando...' : 'Analizar imágenes'}
              </Button>
            </div>
          </>
        )}
      </div>

      {showResults && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 
            className="text-xl font-semibold mb-4 text-left"
            style={{ color: colors.primary.red }}
          >
            Resultados del análisis
          </h2>
          
          <AnalysisResults results={analysisResults} />
          
          <div className="mt-6">
            <label 
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Observaciones
            </label>
            <textarea
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:border-transparent"
              style={{ 
                focusRingColor: colors.primary.red,
                '--tw-ring-color': colors.primary.red
              }}
              rows="4"
              placeholder="Ingrese sus observaciones sobre los resultados..."
            />
            
            <div className="mt-6 flex justify-end space-x-3">
              <Button
                variant="secondary"
                onClick={handleValidateLater}
              >
                Validar después
              </Button>
              <Button
                variant="primary"
                onClick={handleConfirmResults}
              >
                Confirmar resultados
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisPage;
