import React, { useState } from 'react';
import { colors } from '../../config/colors';
import ModalBase from '../ui/ModalBase';
import ModalSelect from '../ui/ModalSelect';
import Button from '../ui/Button';
import { CheckCircle, AlertCircle, FileEdit } from 'lucide-react';

/**
 * Modal para verificar resultados de clasificación
 * Permite confirmar o corregir los resultados del análisis
 * 
 * Flujo:
 * 1. Pregunta inicial: ¿Desea confirmar la clasificación?
 * 2. Si "Confirmar": Cierra y ejecuta onConfirm
 * 3. Si "Corregir": Expande formulario para correcciones
 * 
 * Opciones de corrección:
 * - Nuclear
 * - Mitótico
 * - Negativo
 * - Citoplasmático
 */
const VerifyResultsModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  onCorrect,
  results = [],
  patterns = [], // No usado, usamos las clases predefinidas
  analysisType = 'anas'
}) => {
  const [showCorrectionForm, setShowCorrectionForm] = useState(false);
  const [corrections, setCorrections] = useState({});
  const [observations, setObservations] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Clases de predicción disponibles (deben coincidir con el enum del backend)
  const predictionClasses = [
    { value: 'NUCLEAR', label: 'Nuclear' },
    { value: 'MITOTICO', label: 'Mitótico' },
    { value: 'NEGATIVO', label: 'Negativo' },
    { value: 'CITOPLASMATICO', label: 'Citoplasmático' }
  ];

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

  return (
    <ModalBase
      isOpen={isOpen}
      onClose={handleClose}
      title={showCorrectionForm ? 'Corregir Clasificación' : '¿Desea confirmar la clasificación?'}
      icon={showCorrectionForm ? FileEdit : CheckCircle}
      maxWidth={showCorrectionForm ? "max-w-4xl" : "max-w-md"}
      closeOnOverlayClick={!showCorrectionForm}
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
              Se han analizado {results.length} imagen{results.length !== 1 ? 'es' : ''}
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

            {/* Lista de resultados para corregir */}
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {results.map((result, index) => (
                <div 
                  key={index}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                  style={{ borderColor: colors.border.light }}
                >
                  <div className="flex items-start gap-4">
                    {/* Thumbnail de la imagen */}
                    <div className="flex-shrink-0">
                      {result.imageUrl ? (
                        <img 
                          src={result.imageUrl} 
                          alt={result.fileName || `Imagen ${index + 1}`}
                          className="w-24 h-24 object-cover rounded-lg border"
                          style={{ borderColor: colors.border.light }}
                        />
                      ) : (
                        <div 
                          className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center"
                        >
                          <span className="text-gray-400 text-xs">Sin imagen</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-medium text-gray-700 block">
                            {result.fileName || `Imagen ${index + 1}`}
                          </span>
                          {result.confidence && (
                            <span className="text-xs text-gray-500">
                              Confianza: {result.confidence}%
                            </span>
                          )}
                        </div>
                        <span 
                          className="text-sm px-3 py-1 rounded-full whitespace-nowrap"
                          style={{ 
                            backgroundColor: `${colors.primary.red}15`,
                            color: colors.primary.red
                          }}
                        >
                          {result.prediction || result.class || 'N/A'}
                        </span>
                      </div>

                      <ModalSelect
                        label="Clasificación Corregida"
                        name={`correction-${index}`}
                        options={[
                          { value: '', label: 'Sin corrección (mantener original)' },
                          ...predictionClasses.map(cls => ({
                            value: cls.value,
                            label: cls.label
                          }))
                        ]}
                        value={corrections[index] || ''}
                        onChange={(e) => handleCorrectionChange(index, e.target.value)}
                        placeholder="Seleccione clasificación correcta"
                      />
                    </div>
                  </div>
                </div>
              ))}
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

      {/* Footer con botones */}
      {showCorrectionForm && (
        <div 
          className="px-6 py-3 border-t flex justify-end gap-3"
          style={{ 
            backgroundColor: colors.background.light,
            borderColor: colors.border.light
          }}
        >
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
    </ModalBase>
  );
};

export default VerifyResultsModal;
