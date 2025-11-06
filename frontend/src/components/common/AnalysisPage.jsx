import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { colors } from '../../config/colors';
import Dropzone from '../ui/Dropzone';
import ImagePreview from '../ui/ImagePreview';
import AnalysisResults from '../ui/AnalysisResults';
import Button from '../ui/Button';
import PatientRegistrationForm from './PatientRegistrationForm';
import VerifyResultsModal from './VerifyResultsModal';
import PredictionImage from '../ui/PredictionImage';
import Badge from '../ui/Badge';
import CompareImageModal from '../ui/CompareImageModal';
import useNotificaciones from '../../hooks/useNotificaciones';
import useAuth from '../../hooks/useAuth';
import { predictImages } from '../../services/api/predictionService';
import resultsService from '../../services/api/resultsService';
import { normalizePredictionToEnum, getFormattedClassName } from '../../config/classMapping';
import { getConfidenceBadgeType, formatConfidenceText, getPredictionClassBadgeType, getConfidenceColors } from '../../config/confidenceConfig';
import { DILUTION_OPTIONS, extractShortFilename } from '../../services/utils/constants';

/**
 * Componente unificado para análisis de imágenes médicas
 * Reemplaza la duplicación entre diferentes tipos de análisis
 * Incluye registro de paciente antes del análisis
 * Soporta agregar nuevas imágenes a un resultado existente
 */
const AnalysisPage = ({ 
  title, 
  description, 
  analysisType,
  patterns = [] 
}) => {
  const location = useLocation();
  const navigate = useNavigate();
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
  const [existingResult, setExistingResult] = useState(null); // Resultado existente
  const [existingPredictions, setExistingPredictions] = useState([]); // Predicciones previas
  const [showCompareModal, setShowCompareModal] = useState(false); // Estado para modal de comparación
  const [selectedImageForCompare, setSelectedImageForCompare] = useState(null); // Imagen seleccionada para comparar
  const [hoveredExistingIndex, setHoveredExistingIndex] = useState(null); // Índice de imagen existente con hover
  const { mostrarExito, mostrarInfo, mostrarError } = useNotificaciones();
  const { usuario } = useAuth();
  const isLoadingResultRef = useRef(false); // Ref para evitar cargas duplicadas

  /**
   * Efecto para manejar continuación de resultado existente
   * Carga los datos completos desde la API usando el ID del resultado
   */
  useEffect(() => {
    const loadExistingResult = async () => {
      // Verificar si hay un ID de resultado para continuar
      const continueResultId = location.state?.continueResultId;
      
      if (!continueResultId) {
        return; // No hay resultado para continuar
      }
      
      // Verificar si ya se está cargando o ya se procesó
      if (isLoadingResultRef.current) {
        return; // Ya se está cargando
      }
      
      const processedResultId = sessionStorage.getItem('processedResultId');
      if (processedResultId === String(continueResultId)) {
        return; // Ya se procesó
      }
      
      // Marcar como cargando
      isLoadingResultRef.current = true;
      
      try {
        // Cargar datos completos desde la API
        const result = await resultsService.obtenerResultadoPorId(continueResultId);
        
        // Validar que el resultado tenga paciente
        if (!result.patient) {
          throw new Error('El resultado no tiene información del paciente');
        }
        
        // Validar que el resultado tenga predicciones
        if (!result.predictions || result.predictions.length === 0) {
          throw new Error('El resultado no tiene predicciones');
        }
        
        // Configurar paciente
        setCurrentPatient(result.patient);
        setShowImageUpload(true);
        
        // Configurar resultado existente
        setExistingResult(result);
        
        // Guardar predicciones existentes con sus diluciones
        setExistingPredictions(result.predictions);
        
        // Inicializar diluciones de predicciones existentes
        const existingDilutions = {};
        result.predictions.forEach((pred, index) => {
          existingDilutions[`existing-${index}`] = pred.dilution || '80';
        });
        setDilutions(existingDilutions);
        
        // Configurar observaciones si existen
        if (result.observations) {
          setObservations(result.observations);
        }
        
        // Marcar como procesado
        sessionStorage.setItem('processedResultId', String(result.resultId));
        
        // Mostrar notificación (solo una vez)
        mostrarInfo(
          'Puede agregar y analizar nuevas imágenes para este paciente. Las imágenes previamente analizadas se muestran en la sección de predicciones existentes.',
          { titulo: 'Continuar con Análisis' }
        );
        
      } catch (error) {
        console.error('Error al cargar resultado existente:', error);
        mostrarError(
          error.response?.data?.message || 'No se pudo cargar el resultado. Por favor, intente nuevamente desde la lista de exámenes.',
          { titulo: 'Error al cargar datos' }
        );
        // Limpiar y redirigir
        sessionStorage.removeItem('processedResultId');
        navigate('/dashboard/inicio');
      } finally {
        // Resetear flag de carga
        isLoadingResultRef.current = false;
      }
    };
    
    loadExistingResult();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Solo ejecutar al montar el componente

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
   * Manejar comparación de imágenes de predicciones existentes
   */
  const handleCompareExistingImage = (prediction) => {
    setSelectedImageForCompare({
      imageUrl: prediction.imageUrl,
      imagePath: prediction.imagePath,
      fileName: prediction.imagePath ? prediction.imagePath.split(/[/\\]/).pop() : 'Imagen',
      prediction: prediction.prediction,
      confidence: prediction.confidencePercentage,
      formattedPattern: getFormattedClassName(prediction.prediction)
    });
    setShowCompareModal(true);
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
      mostrarError('Error al conectar con el servicio de análisis');
    } finally {
      setIsAnalyzing(false);
    }
  };

  /**
   * Abrir modal de verificación de resultados
   * AHORA solo abre el modal, NO guarda los resultados
   * Funciona tanto con nuevos análisis como solo con predicciones existentes
   */
  const handleOpenVerifyModal = () => {
    // Verificar si hay datos para verificar (nuevos análisis O predicciones existentes)
    const hasNewResults = analysisResults.length > 0;
    const hasExistingPredictions = existingPredictions.length > 0;

    if (!currentPatient) {
      mostrarError('No hay paciente seleccionado', {
        titulo: 'Error'
      });
      return;
    }

    if (!hasNewResults && !hasExistingPredictions) {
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
   * Guarda los resultados con los archivos de imagen
   * Si hay un resultado existente, agrega las predicciones a ese resultado
   * Si no, crea un nuevo resultado
   * Ahora también maneja el caso de solo actualizar predicciones existentes
   */
  const handleConfirmResults = async () => {
    const hasNewResults = analysisResults.length > 0;
    const hasExistingPredictions = existingPredictions.length > 0;

    if (!currentPatient) {
      mostrarError('No hay paciente seleccionado', {
        titulo: 'Error'
      });
      return;
    }

    if (!hasNewResults && !hasExistingPredictions) {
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
      // Preparar datos de las predicciones NUEVAS (si las hay)
      const predictions = hasNewResults ? analysisResults
        .filter(result => !result.error)
        .map((result, index) => ({
          prediction: normalizePredictionToEnum(result.classifierPrediction),
          confidencePercentage: result.confidence || 0,
          dilution: dilutions[index] || '80',
        })) : [];

      // Obtener los archivos originales de nuevas predicciones (si los hay)
      const imageFiles = hasNewResults ? selectedFiles.filter((_, index) => 
        !analysisResults[index]?.error
      ) : [];

      // Si hay un resultado existente
      if (existingResult && existingResult.resultId) {
        // Preparar diluciones actualizadas de predicciones existentes
        const updatedDilutions = [];
        existingPredictions.forEach((pred, index) => {
          const key = `existing-${index}`;
          if (dilutions[key] && dilutions[key] !== pred.dilution) {
            updatedDilutions.push({
              predictionId: pred.predictionId,
              dilution: dilutions[key]
            });
          }
        });

        // Si solo hay cambios en diluciones o observaciones (sin nuevas predicciones)
        if (predictions.length === 0) {
          // Solo actualizar el resultado existente (sin agregar predicciones)
          await resultsService.actualizarResultado(existingResult.resultId, {
            observations: observations || undefined,
            status: 'VERIFIED'
          });
          
          // Actualizar diluciones si hay cambios
          // Nota: Las diluciones se actualizan a través de actualizarResultado
          // pero el backend no tiene endpoint específico para esto.
          // Se podría mejorar en el futuro.
          
          mostrarExito('Resultado confirmado exitosamente', {
            titulo: 'Confirmación Exitosa'
          });
        } else {
          // Agregar nuevas predicciones al resultado existente
          const addData = {
            newPredictions: predictions,
            updatedDilutions: updatedDilutions.length > 0 ? updatedDilutions : undefined,
            observations: observations || undefined,
            status: 'VERIFIED' // Actualizar status en la misma transacción
          };

          await resultsService.agregarPrediccionesAResultado(
            existingResult.resultId,
            addData,
            imageFiles
          );

          mostrarExito('Nuevas predicciones agregadas y resultado confirmado exitosamente', {
            titulo: 'Confirmación Exitosa'
          });
        }
      } else {
        // Crear nuevo resultado si no hay uno existente
        if (predictions.length === 0) {
          mostrarError('No hay nuevas predicciones para guardar', {
            titulo: 'Error'
          });
          return;
        }

        const resultData = {
          patientId: currentPatient.patientId,
          userId: usuario.userId,
          predictions,
          observations: observations || undefined,
          status: 'VERIFIED'
        };

        await resultsService.crearResultadosBatchConArchivos(resultData, imageFiles);
        
        mostrarExito('Resultados confirmados y guardados exitosamente', {
          titulo: 'Confirmación Exitosa'
        });
      }
      
      // Limpiar después de confirmar
      handleClearFiles();
      setShowVerifyModal(false);
      
      // Limpiar sessionStorage para evitar confusión
      sessionStorage.removeItem('processedResultId');
      
      // Redirigir a inicio
      navigate('/dashboard/inicio');
    } catch (error) {
      console.error('Error al confirmar resultados:', error);
      mostrarError(error.response?.data?.message || 'Error al guardar los resultados confirmados');
    }
  };

  /**
   * Guardar correcciones de resultados
   * Guarda las predicciones originales del ML + correcciones del usuario
   * Si hay un resultado existente, agrega las predicciones a ese resultado
   * Si no, crea un nuevo resultado
   * 
   * NUEVO: Envía predicciones originales + array de correcciones separado
   * Ahora también maneja correcciones de predicciones existentes
   */
  const handleCorrectResults = async (correctionData) => {
    const hasNewResults = analysisResults.length > 0;
    const hasExistingPredictions = existingPredictions.length > 0;

    if (!currentPatient) {
      mostrarError('No hay paciente seleccionado', {
        titulo: 'Error'
      });
      return;
    }

    if (!hasNewResults && !hasExistingPredictions) {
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
      
      // Separar correcciones de predicciones existentes vs nuevas
      const existingCorrections = {};
      const newCorrections = {};
      
      Object.entries(corrections).forEach(([key, value]) => {
        if (key.startsWith('existing-')) {
          existingCorrections[key] = value;
        } else {
          newCorrections[key] = value;
        }
      });
      
      // Preparar predicciones ORIGINALES del ML (sin modificar) - solo nuevas imágenes
      const predictions = hasNewResults ? analysisResults
        .filter(result => !result.error)
        .map((result, index) => ({
          prediction: normalizePredictionToEnum(result.classifierPrediction),
          confidencePercentage: result.confidence || 0,
          dilution: dilutions[index] || '80',
        })) : [];

      // Preparar correcciones de NUEVAS predicciones (solo las que el usuario modificó)
      const newCorrectionsArray = Object.entries(newCorrections)
        .filter(([index, value]) => value && value.trim() !== '') // Solo las que tienen valor
        .map(([index, correctedPrediction]) => ({
          imageIndex: parseInt(index),
          correctedPrediction: normalizePredictionToEnum(correctedPrediction),
          observations: correctionObservations || undefined
        }));

      // Obtener los archivos originales de nuevas predicciones
      const imageFiles = hasNewResults ? selectedFiles.filter((_, index) => 
        !analysisResults[index]?.error
      ) : [];

      const finalObservations = correctionObservations || observations || undefined;

      // Si hay un resultado existente
      if (existingResult && existingResult.resultId) {
        // Preparar diluciones actualizadas de predicciones existentes
        const updatedDilutions = [];
        existingPredictions.forEach((pred, index) => {
          const key = `existing-${index}`;
          if (dilutions[key] && dilutions[key] !== pred.dilution) {
            updatedDilutions.push({
              predictionId: pred.predictionId,
              dilution: dilutions[key]
            });
          }
        });

        // Preparar correcciones de predicciones EXISTENTES
        // Aquí necesitamos crear correcciones para predicciones ya guardadas
        const existingPredictionCorrections = [];
        Object.entries(existingCorrections).forEach(([key, correctedPrediction]) => {
          if (correctedPrediction && correctedPrediction.trim() !== '') {
            const index = parseInt(key.replace('existing-', ''));
            const prediction = existingPredictions[index];
            if (prediction) {
              existingPredictionCorrections.push({
                predictionId: prediction.predictionId,
                correctedPrediction: normalizePredictionToEnum(correctedPrediction),
                observations: correctionObservations || undefined
              });
            }
          }
        });

        // Si solo hay correcciones de predicciones existentes (sin nuevas predicciones)
        if (predictions.length === 0 && existingPredictionCorrections.length > 0) {
          // Crear correcciones para predicciones existentes EN BATCH
          await resultsService.crearCorreccionesBatch(existingPredictionCorrections);

          // Actualizar observaciones del resultado si cambiaron
          if (finalObservations) {
            await resultsService.actualizarResultado(existingResult.resultId, {
              observations: finalObservations
            });
          }

          mostrarExito('Correcciones guardadas exitosamente', {
            titulo: 'Actualización Exitosa'
          });
        } else {
          // Agregar nuevas predicciones al resultado existente (SIN correcciones primero)
          const addData = {
            newPredictions: predictions,
            updatedDilutions: updatedDilutions.length > 0 ? updatedDilutions : undefined,
            observations: finalObservations
            // NO enviar status aquí, se actualizará después según si hay correcciones o no
          };

          const updatedResult = await resultsService.agregarPrediccionesAResultado(
            existingResult.resultId,
            addData,
            imageFiles
          );

          // Acumular todas las correcciones (existentes y nuevas) para crear en batch
          const allCorrections = [];

          // Agregar correcciones de predicciones existentes
          if (existingPredictionCorrections.length > 0) {
            allCorrections.push(...existingPredictionCorrections);
          }

          // Agregar correcciones para las NUEVAS predicciones si las hay
          if (newCorrectionsArray.length > 0 && updatedResult.predictions) {
            // Las últimas N predicciones son las que acabamos de agregar
            const startIndex = updatedResult.predictions.length - predictions.length;
            const newlyAddedPredictions = updatedResult.predictions.slice(startIndex);
            
            for (const correction of newCorrectionsArray) {
              const newPrediction = newlyAddedPredictions[correction.imageIndex];
              if (newPrediction) {
                allCorrections.push({
                  predictionId: newPrediction.predictionId,
                  correctedPrediction: correction.correctedPrediction,
                  observations: correction.observations
                });
              }
            }
          }

          // Crear todas las correcciones en batch si hay alguna
          if (allCorrections.length > 0) {
            await resultsService.crearCorreccionesBatch(allCorrections);
          }

          // Si no hubo correcciones, actualizar status a VERIFIED
          // Si hubo correcciones, el batch ya actualizó el status a CORRECTED
          if (allCorrections.length === 0) {
            await resultsService.actualizarResultado(existingResult.resultId, {
              status: 'VERIFIED'
            });
          }

          mostrarExito(
            allCorrections.length > 0
              ? 'Nuevas predicciones con correcciones agregadas exitosamente'
              : 'Nuevas predicciones agregadas exitosamente',
            { titulo: 'Actualización Exitosa' }
          );
        }
      } else {
        // Crear nuevo resultado con predicciones originales + correcciones
        if (predictions.length === 0) {
          mostrarError('No hay nuevas predicciones para guardar', {
            titulo: 'Error'
          });
          return;
        }

        const resultData = {
          patientId: currentPatient.patientId,
          userId: usuario.userId,
          predictions, // Predicciones originales del ML
          corrections: newCorrectionsArray.length > 0 ? newCorrectionsArray : undefined, // Correcciones del usuario
          observations: finalObservations,
          // No enviamos status, el backend lo determina según si hay correcciones
        };

        await resultsService.crearResultadosBatchConArchivos(resultData, imageFiles);
      
        mostrarExito('Resultados guardados con correcciones exitosamente', {
          titulo: 'Guardado Exitoso'
        });
      }
      
      // Limpiar después de guardar correcciones
      handleClearFiles();
      setShowVerifyModal(false);
      
      // Limpiar sessionStorage
      sessionStorage.removeItem('processedResultId');
      
      // Redirigir a inicio
      navigate('/dashboard/inicio');
    } catch (error) {
      console.error('Error al guardar correcciones:', error);
      mostrarError(error.response?.data?.message || 'Error al guardar las correcciones');
    }
  };

  /**
   * Validar después - guardar con estado PENDING
   * Si hay un resultado existente, agrega las predicciones a ese resultado
   * Si no, crea un nuevo resultado
   * Ahora también maneja el caso de solo actualizar predicciones existentes
   */
  const handleValidateLater = async () => {
    const hasNewResults = analysisResults.length > 0;
    const hasExistingPredictions = existingPredictions.length > 0;

    if (!currentPatient) {
      mostrarError('No hay paciente seleccionado', {
        titulo: 'Error'
      });
      return;
    }

    if (!hasNewResults && !hasExistingPredictions) {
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
      // Preparar datos de predicciones NUEVAS (si las hay)
      const predictions = hasNewResults ? analysisResults
        .filter(result => !result.error)
        .map((result, index) => ({
          prediction: normalizePredictionToEnum(result.classifierPrediction),
          confidencePercentage: result.confidence || 0,
          dilution: dilutions[index] || '80',
        })) : [];

      // Obtener los archivos originales de nuevas predicciones (si los hay)
      const imageFiles = hasNewResults ? selectedFiles.filter((_, index) => 
        !analysisResults[index]?.error
      ) : [];

      // Si hay un resultado existente
      if (existingResult && existingResult.resultId) {
        // Preparar diluciones actualizadas de predicciones existentes
        const updatedDilutions = [];
        existingPredictions.forEach((pred, index) => {
          const key = `existing-${index}`;
          if (dilutions[key] && dilutions[key] !== pred.dilution) {
            updatedDilutions.push({
              predictionId: pred.predictionId,
              dilution: dilutions[key]
            });
          }
        });

        // Si solo hay cambios en diluciones o observaciones (sin nuevas predicciones)
        if (predictions.length === 0 && (updatedDilutions.length > 0 || observations)) {
          // Actualizar solo el resultado existente (mantener estado actual o PENDING)
          await resultsService.actualizarResultado(existingResult.resultId, {
            observations: observations || undefined
          });

          mostrarExito('Cambios guardados exitosamente', {
            titulo: 'Guardado Exitoso'
          });
        } else {
          // Agregar nuevas predicciones al resultado existente
          const addData = {
            newPredictions: predictions,
            updatedDilutions: updatedDilutions.length > 0 ? updatedDilutions : undefined,
            observations: observations || undefined
          };

          await resultsService.agregarPrediccionesAResultado(
            existingResult.resultId,
            addData,
            imageFiles
          );

          mostrarExito('Nuevas predicciones agregadas para validación posterior', {
            titulo: 'Actualización Exitosa'
          });
        }
      } else {
        // Crear nuevo resultado con estado PENDING
        if (predictions.length === 0) {
          mostrarError('No hay nuevas predicciones para guardar', {
            titulo: 'Error'
          });
          return;
        }

        const resultData = {
          patientId: currentPatient.patientId,
          userId: usuario.userId,
          predictions,
          observations: observations || undefined,
          status: 'PENDING'
        };

        await resultsService.crearResultadosBatchConArchivos(resultData, imageFiles);
        
        mostrarExito('Resultados guardados para validación posterior', {
          titulo: 'Guardado Exitoso'
        });
      }
      
      // Limpiar interfaz
      handleClearFiles();
      
      // Limpiar sessionStorage
      sessionStorage.removeItem('processedResultId');
      
      // Redirigir a inicio
      navigate('/dashboard/inicio');
    } catch (error) {
      console.error('Error al guardar resultados:', error);
      mostrarError(error.response?.data?.message || 'Error al guardar los resultados');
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

      {/* Sección de Predicciones Existentes */}
      {existingPredictions.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div 
              className="w-1 h-5 rounded-full"
              style={{ backgroundColor: colors.primary.red }}
            />
            <h2 
              className="text-xl font-semibold text-left"
              style={{ color: colors.text.dark }}
            >
              Predicciones Existentes ({existingPredictions.length})
            </h2>
          </div>
          <p className="text-sm text-gray-600 mb-6">
            Imágenes previamente analizadas para este resultado
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {existingPredictions.map((prediction, index) => (
              <div 
                key={prediction.predictionId || index} 
                className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow"
              >
                {/* Imagen de Predicción */}
                <div 
                  className="aspect-square bg-gray-100 rounded-md mb-3 overflow-hidden relative"
                  onMouseEnter={() => setHoveredExistingIndex(index)}
                  onMouseLeave={() => setHoveredExistingIndex(null)}
                >
                  <PredictionImage
                    imageUrl={prediction.imageUrl}
                    imagePath={prediction.imagePath}
                    alt={`Predicción existente ${index + 1}`}
                    className="w-full h-full object-cover"
                    showFilename={false}
                  />
                  {/* Botón Comparar al pasar el cursor */}
                  {hoveredExistingIndex === index && (
                    <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center transition-opacity">
                      <Button
                        variant="primary"
                        onClick={() => handleCompareExistingImage(prediction)}
                        className="shadow-lg"
                      >
                        Comparar
                      </Button>
                    </div>
                  )}
                </div>

                {/* Información de la Predicción */}
                <div className="space-y-2">
                  {/* Nombre del archivo */}
                  <div>
                    <label className="text-xs font-medium block mb-1" style={{ color: colors.text.secondary }}>
                      Archivo
                    </label>
                    <p 
                      className="text-sm font-medium truncate" 
                      style={{ color: colors.text.primary }}
                      title={prediction.imagePath}
                    >
                      {prediction.imagePath ? extractShortFilename(prediction.imagePath) : `Imagen ${index + 1}`}
                    </p>
                  </div>

                  {/* Predicción */}
                  <div>
                    <label className="text-xs font-medium block mb-1" style={{ color: colors.text.secondary }}>
                      Predicción
                    </label>
                    <Badge type={getPredictionClassBadgeType(prediction.prediction)}>
                      {getFormattedClassName(prediction.prediction)}
                    </Badge>
                  </div>

                  {/* Confianza */}
                  <div>
                    <label className="text-xs font-medium block mb-1" style={{ color: colors.text.secondary }}>
                      Confianza
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{
                            width: `${prediction.confidencePercentage}%`,
                            backgroundColor: getConfidenceColors(prediction.confidencePercentage).bg
                          }}
                        />
                      </div>
                      <Badge type={getConfidenceBadgeType(prediction.confidencePercentage)}>
                        {formatConfidenceText(prediction.confidencePercentage)}
                      </Badge>
                    </div>
                  </div>

                  {/* Dilución */}
                  <div>
                    <label className="text-xs font-medium block mb-2" style={{ color: colors.text.secondary }}>
                      Dilución de la muestra
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {DILUTION_OPTIONS.map(option => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            const newDilutions = { ...dilutions };
                            newDilutions[`existing-${index}`] = option.value;
                            setDilutions(newDilutions);
                          }}
                          className={`px-2 py-1.5 text-xs font-medium rounded-md transition-all ${
                            (dilutions[`existing-${index}`] || prediction.dilution) === option.value
                              ? 'text-white shadow-md'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                          style={{
                            backgroundColor: (dilutions[`existing-${index}`] || prediction.dilution) === option.value 
                              ? colors.primary.red 
                              : undefined
                          }}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Sección de Observaciones y Acciones para predicciones existentes */}
          {!showResults && (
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
                  Guardar cambios
                </Button>
                <Button
                  variant="primary"
                  onClick={handleOpenVerifyModal}
                >
                  Verificar resultados
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {showResults && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 
            className="text-xl font-semibold mb-4 text-left"
            style={{ color: colors.primary.red }}
          >
            {existingPredictions.length > 0 ? 'Nuevos Resultados del Análisis' : 'Resultados del Análisis'}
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
        existingPredictions={existingPredictions}
        patterns={patterns}
        analysisType={analysisType}
        patient={currentPatient}
      />

      {/* Modal de Comparación de Imágenes */}
      <CompareImageModal
        isOpen={showCompareModal}
        onClose={() => setShowCompareModal(false)}
        selectedImage={selectedImageForCompare}
      />
    </div>
  );
};

export default AnalysisPage;

