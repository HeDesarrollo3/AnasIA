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
import { normalizePredictionToEnum } from '../../config/classMapping';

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
  const [dilutions, setDilutions] = useState({}); // Estado para diluciones por imagen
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
    setDilutions({}); // Limpiar diluciones seleccionadas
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
   * AHORA solo abre el modal, NO guarda los resultados
   */
  const handleOpenVerifyModal = () => {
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

    // Solo abrir el modal, los resultados se guardarán cuando se confirme
    setShowVerifyModal(true);
  };

  /**
   * Confirmar resultados sin correcciones
   * AHORA guarda los resultados al confirmar (no antes)
   */
  const handleConfirmResults = async () => {
    if (!currentPatient || analysisResults.length === 0) {
      mostrarError('No hay resultados para confirmar', {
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
        .map((result, index) => ({
          prediction: normalizePredictionToEnum(result.classifierPrediction), // ¡NORMALIZAR!
          confidencePercentage: result.confidence || 0,
          dilution: dilutions[index] || '5', // Dilución seleccionada por el usuario o por defecto 1:5
          imagePath: result.fileName // Nombre del archivo
        }));

      if (resultsToSave.length === 0) {
        mostrarError('No hay resultados válidos para guardar', {
          titulo: 'Error'
        });
        return;
      }

      // Crear y guardar resultados directamente como VERIFIED
      await resultsService.crearResultadosBatch({
        patientId: currentPatient.patientId,
        userId: usuario.userId,
        predictions: resultsToSave, // Cambiar 'results' a 'predictions' para coincidir con el DTO
        observations: observations || undefined,
        status: 'VERIFIED' // Estado VERIFIED al confirmar
      });
      
      mostrarExito('Resultados confirmados y guardados exitosamente', {
        titulo: 'Confirmación Exitosa'
      });
      
      // Limpiar después de confirmar
      handleClearFiles();
      setShowVerifyModal(false);
    } catch (error) {
      console.error('Error al confirmar resultados:', error);
      mostrarError('Error al guardar los resultados confirmados', {
        titulo: 'Error de Confirmación'
      });
    }
  };

  /**
   * Guardar correcciones de resultados
   * AHORA guarda los resultados con correcciones al guardar (no antes)
   */
  const handleCorrectResults = async (correctionData) => {
    if (!currentPatient || analysisResults.length === 0) {
      mostrarError('No hay resultados para corregir', {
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
      const { corrections, observations: correctionObservations } = correctionData;
      
      // Preparar resultados: algunos tendrán correcciones, otros no
      const resultsToSave = analysisResults
        .filter(result => !result.error)
        .map((result, index) => {
          const correctedValue = corrections[index];
          
          return {
            prediction: normalizePredictionToEnum(correctedValue || result.classifierPrediction), // ¡NORMALIZAR!
            confidencePercentage: result.confidence || 0,
            dilution: dilutions[index] || '5', // Dilución seleccionada por el usuario o por defecto 1:5
            imagePath: result.fileName // Nombre del archivo
          };
        });

      if (resultsToSave.length === 0) {
        mostrarError('No hay resultados válidos para guardar', {
          titulo: 'Error'
        });
        return;
      }

      // Guardar resultados en batch con estado CORRECTED
      await resultsService.crearResultadosBatch({
        patientId: currentPatient.patientId,
        userId: usuario.userId,
        predictions: resultsToSave, // Cambiar 'results' a 'predictions'
        observations: correctionObservations || observations || undefined,
        status: 'CORRECTED' // Estado CORRECTED cuando hay correcciones
      });
      
      mostrarExito('Resultados guardados con correcciones exitosamente', {
        titulo: 'Guardado Exitoso'
      });
      
      // Limpiar después de guardar correcciones
      handleClearFiles();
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
        .map((result, index) => ({
          prediction: normalizePredictionToEnum(result.classifierPrediction), // ¡NORMALIZAR!
          confidencePercentage: result.confidence || 0,
          dilution: dilutions[index] || '5', // Dilución seleccionada por el usuario o por defecto 1:5
          imagePath: result.fileName // Nombre del archivo
        }));

      if (resultsToSave.length === 0) {
        mostrarError('No hay resultados válidos para guardar', {
          titulo: 'Error'
        });
        return;
      }

      // Guardar resultados en batch con estado PENDING
      await resultsService.crearResultadosBatch({
        patientId: currentPatient.patientId,
        userId: usuario.userId,
        predictions: resultsToSave, // Cambiar 'results' a 'predictions'
        observations: observations || undefined,
        status: 'PENDING' // Estado PENDING para validar después
      });
      
      mostrarExito('Resultados guardados para validación posterior', {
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
              onDilutionChange={setDilutions}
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
          
          <AnalysisResults 
            results={analysisResults}
            type={analysisType}
          />
          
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

