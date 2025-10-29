import React, { useState } from 'react';
import { colors } from '../../config/colors';
import Dropzone from '../ui/Dropzone';
import ImagePreview from '../ui/ImagePreview';
import AnalysisResults from '../ui/AnalysisResults';
import Button from '../ui/Button';
import PatientRegistrationForm from './PatientRegistrationForm';
import VerifyResultsModal from './VerifyResultsModal';
import useNotificaciones from '../../hooks/useNotificaciones';
import useAuth from '../../hooks/useAuth';
import { predictImages } from '../../services/api/predictionService';
import resultsService from '../../services/api/resultsService';

/**
 * Componente unificado para análisis de imágenes médicas
 * Reemplaza la duplicación entre diferentes tipos de análisis
 * Incluye registro de paciente antes del análisis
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
  const [currentPatient, setCurrentPatient] = useState(null);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [savedResultIds, setSavedResultIds] = useState([]);
  const { mostrarExito, mostrarInfo, mostrarError } = useNotificaciones();
  const { usuario } = useAuth();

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

  /**
   * Manejar registro exitoso de paciente
   */
  const handlePatientCreated = (patient) => {
    setCurrentPatient(patient);
    setShowImageUpload(true);
    mostrarInfo('Paciente registrado. Ahora puede cargar las imágenes para análisis.', {
      titulo: 'Continuar con Análisis'
    });
  };

  /**
   * Cambiar paciente
   */
  const handleChangePatient = () => {
    setCurrentPatient(null);
    setShowImageUpload(false);
    handleClearFiles();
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

  /**
   * Abrir modal de verificación de resultados
   */
  const handleOpenVerifyModal = async () => {
    // Primero guardar los resultados antes de abrir el modal
    if (!currentPatient || analysisResults.length === 0) {
      mostrarError('No hay resultados para verificar', {
        titulo: 'Error'
      });
      return;
    }

    if (!usuario || !usuario.userId) {
      mostrarError('Usuario no autenticado', {
        titulo: 'Error de Autenticación'
      });
      return;
    }

    try {
      // Preparar datos para el batch
      const resultsToSave = analysisResults
        .filter(result => !result.error)
        .map(result => ({
          prediction: mapPredictionToEnum(result.classifierPrediction || result.pattern),
          confidencePercentage: result.confidence || 0,
          status: 'PENDING', // Guardar como PENDING inicialmente
          fileName: result.fileName,
          imagePath: result.imageUrl || undefined
        }));

      if (resultsToSave.length === 0) {
        mostrarError('No hay resultados válidos para guardar', {
          titulo: 'Error'
        });
        return;
      }

      // Guardar resultados en batch
      const savedResults = await resultsService.crearResultadosBatch({
        patientId: currentPatient.patientId,
        userId: usuario.userId,
        results: resultsToSave,
        observations: observations || undefined
      });

      // Guardar los IDs de los resultados creados
      setSavedResultIds(savedResults.map(r => r.resultId));
      
      // Abrir modal de verificación
      setShowVerifyModal(true);
    } catch (error) {
      console.error('Error al guardar resultados:', error);
      mostrarError('Error al guardar los resultados antes de verificar', {
        titulo: 'Error al Guardar'
      });
    }
  };

  /**
   * Mapea la predicción del API a los valores del enum PredictionClass
   */
  const mapPredictionToEnum = (prediction) => {
    const predictionUpper = prediction?.toUpperCase();
    const validPredictions = ['NUCLEAR', 'MITOTICO', 'NEGATIVO', 'CITOPLASMATICO'];
    
    if (validPredictions.includes(predictionUpper)) {
      return predictionUpper;
    }
    
    // Si no coincide, intentar mapear por similitud
    if (predictionUpper?.includes('NUCLEAR')) return 'NUCLEAR';
    if (predictionUpper?.includes('MITOT')) return 'MITOTICO';
    if (predictionUpper?.includes('NEGATIV')) return 'NEGATIVO';
    if (predictionUpper?.includes('CITOPLASM')) return 'CITOPLASMATICO';
    
    // Por defecto, devolver NEGATIVO si no se puede determinar
    return 'NEGATIVO';
  };

  /**
   * Confirmar resultados sin correcciones
   */
  const handleConfirmResults = async () => {
    if (savedResultIds.length === 0) {
      mostrarError('No hay resultados guardados para confirmar', {
        titulo: 'Error'
      });
      return;
    }

    try {
      // Actualizar estado de todos los resultados guardados a VERIFIED
      await resultsService.actualizarEstadosBatch(savedResultIds, 'VERIFIED');
      
      mostrarExito('Resultados confirmados y verificados exitosamente', {
        titulo: 'Confirmación Exitosa'
      });
      
      // Limpiar después de confirmar
      handleClearFiles();
      setSavedResultIds([]);
      setShowVerifyModal(false);
    } catch (error) {
      console.error('Error al confirmar resultados:', error);
      mostrarError('Error al confirmar los resultados', {
        titulo: 'Error de Confirmación'
      });
    }
  };

  /**
   * Guardar correcciones de resultados
   */
  const handleCorrectResults = async (correctionData) => {
    if (savedResultIds.length === 0) {
      mostrarError('No hay resultados guardados para corregir', {
        titulo: 'Error'
      });
      return;
    }

    try {
      const { corrections, observations: correctionObservations } = correctionData;
      
      // Procesar correcciones para cada resultado que tenga una corrección
      const correctionPromises = Object.entries(corrections)
        .filter(([index, correctedValue]) => correctedValue && savedResultIds[index])
        .map(async ([index, correctedValue]) => {
          // Crear la corrección (esto cambia automáticamente el estado a CORRECTED)
          await resultsService.crearCorreccion(savedResultIds[index], {
            correctedPrediction: correctedValue,
            observations: correctionObservations || undefined
          });
        });

      await Promise.all(correctionPromises);
      
      mostrarExito('Correcciones guardadas exitosamente', {
        titulo: 'Corrección Exitosa'
      });
      
      // Limpiar después de guardar correcciones
      handleClearFiles();
      setSavedResultIds([]);
      setShowVerifyModal(false);
    } catch (error) {
      console.error('Error al guardar correcciones:', error);
      mostrarError('Error al guardar las correcciones', {
        titulo: 'Error de Corrección'
      });
    }
  };

  const handleValidateLater = async () => {
    if (!currentPatient || analysisResults.length === 0) {
      mostrarError('No hay resultados para guardar', {
        titulo: 'Error'
      });
      return;
    }

    if (!usuario || !usuario.userId) {
      mostrarError('Usuario no autenticado', {
        titulo: 'Error de Autenticación'
      });
      return;
    }

    try {
      // Preparar datos para el batch
      const resultsToSave = analysisResults
        .filter(result => !result.error)
        .map(result => ({
          prediction: mapPredictionToEnum(result.classifierPrediction || result.pattern),
          confidencePercentage: result.confidence || 0,
          status: 'PENDING',
          fileName: result.fileName,
          imagePath: result.imageUrl || undefined
        }));

      if (resultsToSave.length === 0) {
        mostrarError('No hay resultados válidos para guardar', {
          titulo: 'Error'
        });
        return;
      }

      // Guardar resultados en batch
      const savedResults = await resultsService.crearResultadosBatch({
        patientId: currentPatient.patientId,
        userId: usuario.userId,
        results: resultsToSave,
        observations: observations || undefined
      });
      
      mostrarExito(`${savedResults.length} resultados guardados para validación posterior`, {
        titulo: 'Guardado Exitoso'
      });
      
      // Limpiar interfaz
      handleClearFiles();
    } catch (error) {
      console.error('Error al guardar resultados:', error);
      mostrarError('Error al guardar los resultados', {
        titulo: 'Error al Guardar'
      });
    }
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

      {/* Formulario de Registro de Paciente */}
      {!showImageUpload && (
        <PatientRegistrationForm
          onSuccess={() => setShowImageUpload(true)}
          onPatientCreated={handlePatientCreated}
        />
      )}

      {/* Información del paciente actual y opción de cambiar */}
      {showImageUpload && currentPatient && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Paciente:</span> {currentPatient.fullName}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Documento:</span> {currentPatient.documentType} - {currentPatient.documentNumber}
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={handleChangePatient}
              className="text-sm"
            >
              Cambiar Paciente
            </Button>
          </div>
        </div>
      )}
      
      {/* Sección de Carga de Imágenes */}
      {showImageUpload && (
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
      )}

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
                onClick={handleOpenVerifyModal}
              >
                Verificar resultados
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Verificación de Resultados */}
      <VerifyResultsModal
        isOpen={showVerifyModal}
        onClose={() => setShowVerifyModal(false)}
        onConfirm={handleConfirmResults}
        onCorrect={handleCorrectResults}
        results={analysisResults}
        patterns={patterns}
        analysisType={analysisType}
      />
    </div>
  );
};

export default AnalysisPage;

