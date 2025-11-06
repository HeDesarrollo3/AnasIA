import React, { useState } from 'react';
import { colors } from '../../config/colors';
import ModalBase from '../ui/ModalBase';
import SimpleClassSelector from '../ui/SimpleClassSelector';
import Button from '../ui/Button';
import PredictionImage from '../ui/PredictionImage';
import CompareImageModal from '../ui/CompareImageModal';
import Badge from '../ui/Badge';
import { CheckCircle, AlertCircle, FileEdit } from 'lucide-react';
import { getFormattedClassName } from '../../config/classMapping';
import { extractShortFilename } from '../../services/utils/constants';

/**
 * Modal para verificar resultados de clasificación
 * Permite confirmar o corregir los resultados del análisis
 * 
 * Flujo:
 * 1. Pregunta inicial: ¿Desea confirmar la clasificación?
 * 2. Si "Confirmar": Cierra y ejecuta onConfirm
 * 3. Si "Corregir": Expande formulario para correcciones
 * 
 * Usa HierarchicalClassSelector para seleccionar clases de corrección
 * 
 * Ahora soporta:
 * - Predicciones existentes (de resultados continuados)
 * - Nuevos resultados (recién analizados)
 */
const VerifyResultsModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  onCorrect,
  results = [],
  existingPredictions = [], // Predicciones existentes al continuar examen
  patterns = [], // No usado
  analysisType = 'anas',
  patient = null // Información del paciente
}) => {
  const [showCorrectionForm, setShowCorrectionForm] = useState(false);
  const [corrections, setCorrections] = useState({});
  const [observations, setObservations] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [selectedImageForCompare, setSelectedImageForCompare] = useState(null);

  // Calcular totales
  const totalImages = existingPredictions.length + results.length;

  /**
   * Resetear el modal al estado inicial
   */
  const handleReset = () => {
    setShowCorrectionForm(false);
    setCorrections({});
    setObservations('');
    setIsSubmitting(false);
  };

  /**
   * Cerrar modal y resetear estado
   */
  const handleClose = () => {
    handleReset();
    onClose();
  };

  /**
   * Confirmar resultados sin correcciones
   */
  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      await onConfirm();
      handleClose();
    } catch (error) {
      console.error('Error al confirmar:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Mostrar formulario de corrección
   */
  const handleShowCorrection = () => {
    setShowCorrectionForm(true);
  };

  /**
   * Manejar cambio en corrección de resultado
   */
  const handleCorrectionChange = (imageIndex, correctedValue) => {
    setCorrections(prev => ({
      ...prev,
      [imageIndex]: correctedValue
    }));
  };

  /**
   * Enviar correcciones
   */
  const handleSubmitCorrections = async () => {
    setIsSubmitting(true);
    try {
      const correctionData = {
        corrections,
        observations,
        results
      };
      await onCorrect(correctionData);
      handleClose();
    } catch (error) {
      console.error('Error al enviar correcciones:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Verificar si hay correcciones pendientes
   */
  const hasPendingCorrections = () => {
    return Object.keys(corrections).length > 0 || observations.trim() !== '';
  };

  /**
   * Manejar comparación de imágenes
   */
  const handleCompareImage = (imageData) => {
    setSelectedImageForCompare(imageData);
    setShowCompareModal(true);
  };

  return (
    <>
    <ModalBase
      isOpen={isOpen}
      onClose={handleClose}
      title={showCorrectionForm ? 'Corregir Clasificación' : '¿Desea confirmar la clasificación?'}
      icon={showCorrectionForm ? FileEdit : CheckCircle}
      maxWidth={showCorrectionForm ? "max-w-7xl" : "max-w-md"}
      closeOnOverlayClick={!showCorrectionForm}
      footer={showCorrectionForm && (
        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          
          <Button
            variant="primary"
            onClick={handleSubmitCorrections}
            disabled={isSubmitting || !hasPendingCorrections()}
          >
            {isSubmitting ? 'Guardando...' : 'Guardar Correcciones'}
          </Button>
        </div>
      )}
    >
      <div className={showCorrectionForm ? "px-8 py-6" : "px-6 py-4"}>
        {!showCorrectionForm ? (
          /* Vista inicial: Pregunta de confirmación */
          <div className="text-center py-4">
            <div 
              className="mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-3"
              style={{ backgroundColor: `${colors.primary.red}15` }}
            >
              <AlertCircle size={24} style={{ color: colors.primary.red }} />
            </div>
            
            <p className="text-gray-700 text-base mb-2">
              {existingPredictions.length > 0 && results.length > 0 ? (
                <>Se encontraron {existingPredictions.length} predicción{existingPredictions.length !== 1 ? 'es' : ''} existente{existingPredictions.length !== 1 ? 's' : ''} y se han analizado {results.length} imagen{results.length !== 1 ? 'es' : ''} nueva{results.length !== 1 ? 's' : ''}</>
              ) : existingPredictions.length > 0 ? (
                <>Se encontraron {existingPredictions.length} predicción{existingPredictions.length !== 1 ? 'es' : ''} existente{existingPredictions.length !== 1 ? 's' : ''}</>
              ) : (
                <>Se han analizado {results.length} imagen{results.length !== 1 ? 'es' : ''}</>
              )}
            </p>
            <p className="text-gray-600 text-sm mb-6">
              ¿Los resultados de la clasificación son correctos?
            </p>

            <div className="flex gap-3 justify-center">
              <Button
                variant="secondary"
                onClick={handleShowCorrection}
                disabled={isSubmitting}
              >
                <FileEdit size={18} className="mr-2" />
                Corregir
              </Button>
              
              <Button
                variant="primary"
                onClick={handleConfirm}
                disabled={isSubmitting}
              >
                <CheckCircle size={18} className="mr-2" />
                Confirmar
              </Button>
            </div>
          </div>
        ) : (
          /* Vista expandida: Formulario de corrección */
          <div className="space-y-6">
            <div 
              className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6"
            >
              <p className="text-sm text-blue-800">
                <strong>Instrucciones:</strong> Seleccione la clasificación correcta para cada imagen 
                que necesite corrección. Las imágenes no modificadas se guardarán con su resultado original.
              </p>
            </div>

            {/* Información del Paciente */}
            {patient && (
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <div 
                    className="w-1 h-5 rounded-full"
                    style={{ backgroundColor: colors.primary.red }}
                  />
                  <h3 className="text-lg font-semibold" style={{ color: colors.text.dark }}>
                    Información del Paciente
                  </h3>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs font-medium" style={{ color: colors.text.secondary }}>
                        Nombre Completo
                      </label>
                      <p className="text-sm mt-1 font-medium" style={{ color: colors.text.primary }}>
                        {patient.fullName || '-'}
                      </p>
                    </div>
                    <div>
                      <label className="text-xs font-medium" style={{ color: colors.text.secondary }}>
                        Tipo de Documento
                      </label>
                      <div className="mt-1">
                        <Badge type="neutral" size="sm">
                          {patient.documentType || '-'}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium" style={{ color: colors.text.secondary }}>
                        Número de Documento
                      </label>
                      <p className="text-sm mt-1 font-medium" style={{ color: colors.text.primary }}>
                        {patient.documentNumber || '-'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Lista de resultados para corregir */}
            <div className="space-y-6">
              {/* Sección de Predicciones Existentes */}
              {existingPredictions.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div 
                      className="w-1 h-5 rounded-full"
                      style={{ backgroundColor: colors.primary.red }}
                    />
                    <h3 className="text-lg font-semibold" style={{ color: colors.text.dark }}>
                      Predicciones Existentes ({existingPredictions.length})
                    </h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {existingPredictions.map((prediction, index) => (
                      <div 
                        key={`existing-${prediction.predictionId || index}`}
                        className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                        style={{ borderColor: colors.border.light }}
                      >
                        {/* Imagen - Tamaño más grande */}
                        <div className="aspect-square bg-gray-100 rounded-lg mb-3 overflow-hidden relative group">
                          <PredictionImage
                            imageUrl={prediction.imageUrl}
                            imagePath={prediction.imagePath}
                            alt={prediction.imagePath ? extractShortFilename(prediction.imagePath) : `Predicción ${index + 1}`}
                            className="w-full h-full object-cover"
                            showFilename={false}
                          />
                          {/* Botón Comparar al pasar el cursor */}
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center transition-opacity rounded-lg opacity-0 group-hover:opacity-100">
                            <Button
                              variant="primary"
                              onClick={() => handleCompareImage({
                                imageUrl: prediction.imageUrl,
                                imagePath: prediction.imagePath,
                                fileName: prediction.imagePath ? extractShortFilename(prediction.imagePath) : `Predicción ${index + 1}`,
                                prediction: prediction.prediction,
                                confidence: prediction.confidencePercentage,
                                formattedPattern: getFormattedClassName(prediction.prediction)
                              })}
                              className="shadow-lg"
                            >
                              Comparar
                            </Button>
                          </div>
                        </div>

                        {/* Información de la Predicción */}
                        <div className="space-y-3">
                          <div>
                            <span className="text-sm font-medium text-gray-700 block mb-1 truncate" title={prediction.imagePath ? extractShortFilename(prediction.imagePath) : `Predicción ${index + 1}`}>
                              {prediction.imagePath ? extractShortFilename(prediction.imagePath) : `Predicción ${index + 1}`}
                            </span>
                            {prediction.confidencePercentage !== undefined && (
                              <span className="text-xs text-gray-500 block mb-2">
                                Confianza: {prediction.confidencePercentage}%
                              </span>
                            )}
                            {/* Mostrar predicción actual de forma destacada */}
                            <div className="mt-2">
                              <span className="text-xs font-medium text-gray-600 block mb-1">
                                Patrón:
                              </span>
                              <span 
                                className="inline-block text-xs font-medium px-2.5 py-1.5 rounded-lg"
                                style={{ 
                                  backgroundColor: `${colors.primary.red}10`,
                                  color: colors.primary.red,
                                  border: `1px solid ${colors.primary.red}30`
                                }}
                              >
                                {getFormattedClassName(prediction.prediction)}
                              </span>
                            </div>
                          </div>

                          <SimpleClassSelector
                            label="Clasificación Corregida"
                            value={corrections[`existing-${index}`] || ''}
                            onChange={(e) => handleCorrectionChange(`existing-${index}`, e.target.value)}
                            placeholder="Mantener predicción original"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sección de Nuevos Resultados */}
              {results.length > 0 && (
                <div>
                  {existingPredictions.length > 0 && (
                    <div className="flex items-center gap-2 mb-4">
                      <div 
                        className="w-1 h-5 rounded-full"
                        style={{ backgroundColor: colors.primary.red }}
                      />
                      <h3 className="text-lg font-semibold" style={{ color: colors.text.dark }}>
                        Nuevos Resultados ({results.length})
                      </h3>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {results.map((result, index) => (
                      <div 
                        key={index}
                        className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                        style={{ borderColor: colors.border.light }}
                      >
                        {/* Imagen Grande */}
                        {result.imageUrl ? (
                          <div className="aspect-square bg-gray-100 rounded-lg mb-3 overflow-hidden relative group">
                            <img 
                              src={result.imageUrl} 
                              alt={result.fileName || `Imagen ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                            {/* Botón Comparar al pasar el cursor */}
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center transition-opacity rounded-lg opacity-0 group-hover:opacity-100">
                              <Button
                                variant="primary"
                                onClick={() => handleCompareImage({
                                  imageUrl: result.imageUrl,
                                  fileName: result.fileName || `Imagen ${index + 1}`,
                                  prediction: result.classifierPrediction || result.prediction || result.class,
                                  confidence: result.confidence,
                                  formattedPattern: result.formattedPattern || getFormattedClassName(result.classifierPrediction || result.prediction || result.class)
                                })}
                                className="shadow-lg"
                              >
                                Comparar
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                            <span className="text-gray-400 text-xs">Sin imagen</span>
                          </div>
                        )}

                        {/* Información de la Predicción */}
                        <div className="space-y-3">
                          <div>
                            <span className="text-sm font-medium text-gray-700 block mb-1 truncate" title={result.fileName || `Imagen ${index + 1}`}>
                              {result.fileName || `Imagen ${index + 1}`}
                            </span>
                            {result.confidence !== undefined && (
                              <span className="text-xs text-gray-500 block mb-2">
                                Confianza: {result.confidence}%
                              </span>
                            )}
                            {/* Mostrar predicción actual de forma destacada */}
                            <div className="mt-2">
                              <span className="text-xs font-medium text-gray-600 block mb-1">
                                Patrón:
                              </span>
                              <span 
                                className="inline-block text-xs font-medium px-2.5 py-1.5 rounded-lg"
                                style={{ 
                                  backgroundColor: `${colors.primary.red}10`,
                                  color: colors.primary.red,
                                  border: `1px solid ${colors.primary.red}30`
                                }}
                              >
                                {result.formattedPattern || getFormattedClassName(result.classifierPrediction || result.prediction || result.class)}
                              </span>
                            </div>
                          </div>

                          <SimpleClassSelector
                            label="Clasificación Corregida"
                            value={corrections[index] || ''}
                            onChange={(e) => handleCorrectionChange(index, e.target.value)}
                            placeholder="Mantener predicción original"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Campo de observaciones */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Observaciones
              </label>
              <textarea
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:border-transparent"
                style={{ 
                  '--tw-ring-color': colors.primary.red
                }}
                rows="4"
                placeholder="Ingrese observaciones sobre las correcciones realizadas..."
              />
            </div>
          </div>
        )}
      </div>
    </ModalBase>

    {/* Modal de Comparación de Imágenes */}
    <CompareImageModal
      isOpen={showCompareModal}
      onClose={() => setShowCompareModal(false)}
      selectedImage={selectedImageForCompare}
    />
    </>
  );
};

export default VerifyResultsModal;
