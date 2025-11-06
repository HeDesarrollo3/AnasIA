import React from 'react';
import { colors } from '../../config/colors';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import ModalBase from '../ui/ModalBase';
import LoadingSpinner from '../ui/LoadingSpinner';
import PredictionImage from '../ui/PredictionImage';
import { FileText } from 'lucide-react';
import { 
  formatDateTime, 
  getValidationBadgeType,
  formatFieldValue
} from '../../services/utils/traceabilityUtils';
import { 
  getPredictionClassBadgeType, 
  getConfidenceBadgeType, 
  formatConfidenceText 
} from '../../config/confidenceConfig';
import { getFormattedClassName, getGeneralClass } from '../../config/classMapping';
import { formatDilution, formatRoleBackendToFrontend, extractShortFilename } from '../../services/utils/constants';

/**
 * Obtiene los colores para el badge de rol (mismo estilo que UsersTable)
 */
const getRoleBadgeStyle = (role) => {
  const formattedRole = formatRoleBackendToFrontend(role);
  const roleColors = {
    'Administrador': {
      background: '#FFF3CD',
      text: '#856404',
      border: '#FFE69C'
    },
    'Estándar': {
      background: '#E7F3FF',
      text: '#004085',
      border: '#B8DAFF'
    },
  };
  return roleColors[formattedRole] || {
    background: '#F5F5F5',
    text: '#686868',
    border: '#E0E0E0'
  };
};

const RecordDetailModal = ({ record, onClose, isLoading }) => {
  if (!record) return null;

  const renderEntityInfo = () => {
    const { entityTypeLabel, patientName, affectedUserName, predictions } = record;

    // Información del Usuario
    if (affectedUserName) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
              Nombre del Usuario
            </label>
            <p className="text-base mt-1" style={{ color: colors.text.primary }}>
              {record.affectedUserName || '-'}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
              Username
            </label>
            <p className="text-base mt-1" style={{ color: colors.text.primary }}>
              {record.affectedUserUsername || '-'}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
              Rol
            </label>
            <div className="mt-1">
              <span 
                className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border"
                style={{ 
                  backgroundColor: getRoleBadgeStyle(record.affectedUserRole).background,
                  color: getRoleBadgeStyle(record.affectedUserRole).text,
                  borderColor: getRoleBadgeStyle(record.affectedUserRole).border
                }}
              >
                {formatRoleBackendToFrontend(record.affectedUserRole) || '-'}
              </span>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
              Correo Electrónico
            </label>
            <p className="text-base mt-1" style={{ color: colors.text.primary }}>
              {record.affectedUserEmail || '-'}
            </p>
          </div>
        </div>
      );
    }

    // Información de Corrección
    if (entityTypeLabel === 'Corrección' && predictions && predictions.length > 0) {
      // Verificar si hay nuevas predicciones agregadas (similar a resultados)
      const hasNewPredictions = record.newPredictionsAdded > 0;
      
      // Separar predicciones en anteriores y nuevas si hay nuevas agregadas
      const previousPredictions = hasNewPredictions 
        ? predictions.slice(0, predictions.length - record.newPredictionsAdded)
        : [];
      const newPredictions = hasNewPredictions 
        ? record.addedPredictions || predictions.slice(-record.newPredictionsAdded)
        : predictions;
      
      // Función auxiliar para renderizar correcciones
      const renderCorrectionsGrid = (preds) => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {preds.map((prediction, index) => {
            const formattedOriginal = getFormattedClassName(prediction.prediction);
            const generalClass = getGeneralClass(prediction.prediction);
            const predictionBadgeType = getPredictionClassBadgeType(generalClass || prediction.prediction);
            const confidenceBadgeType = getConfidenceBadgeType(prediction.confidencePercentage);

            return (
              <div key={prediction.predictionId || index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                {/* Imagen */}
                <div className="aspect-square bg-gray-100 rounded-md mb-3 overflow-hidden">
                  <PredictionImage
                    imageUrl={prediction.imageUrl}
                    imagePath={prediction.imagePath}
                    alt={`Corrección ${index + 1}`}
                    className="w-full h-full object-cover"
                    showFilename={false}
                  />
                </div>
                
                {/* Información */}
                <div className="space-y-2">
                  <div>
                    <label className="text-xs font-medium block mb-1" style={{ color: colors.text.secondary }}>
                      Archivo
                    </label>
                    <p 
                      className="text-xs font-medium truncate" 
                      style={{ color: colors.text.primary }}
                      title={prediction.imagePath}
                    >
                      {prediction.imagePath ? extractShortFilename(prediction.imagePath) : `Imagen ${index + 1}`}
                    </p>
                  </div>

                  <div>
                    <label className="text-xs font-medium block mb-1" style={{ color: colors.text.secondary }}>
                      Predicción Original
                    </label>
                    <Badge type={predictionBadgeType} size="sm">
                      {formattedOriginal}
                    </Badge>
                  </div>

                  <div>
                    <label className="text-xs font-medium block mb-1" style={{ color: colors.text.secondary }}>
                      Confianza
                    </label>
                    <Badge type={confidenceBadgeType} size="sm">
                      {formatConfidenceText(prediction.confidencePercentage)}
                    </Badge>
                  </div>

                  {prediction.correction && (
                    <div>
                      <label className="text-xs font-medium block mb-1" style={{ color: colors.text.secondary }}>
                        Corregida a
                      </label>
                      <Badge type={getPredictionClassBadgeType(getGeneralClass(prediction.correction.correctedPrediction) || prediction.correction.correctedPrediction)} size="sm">
                        {getFormattedClassName(prediction.correction.correctedPrediction)}
                      </Badge>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-medium block mb-1" style={{ color: colors.text.secondary }}>
                      Dilución
                    </label>
                    <p className="text-xs" style={{ color: colors.text.primary }}>
                      {formatDilution(prediction.dilution)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      );
      
      return (
        <div>
          {/* Correcciones Finales (nuevas predicciones agregadas) */}
          {hasNewPredictions && (
            <div className="mb-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-2">
                <label className="text-lg font-semibold" style={{ color: colors.text.dark }}>
                  Correcciones Finales ({newPredictions.length} nuevas imágenes)
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-base font-medium" style={{ color: colors.text.secondary }}>Fecha:</span>
                  <span className="text-base font-medium" style={{ color: colors.text.primary }}>
                    {record.dateTime ? formatDateTime(record.dateTime) : '-'}
                  </span>
                </div>
              </div>
              {renderCorrectionsGrid(newPredictions)}
              
              {/* Observaciones de las correcciones */}
              {newPredictions.some(p => p.correction?.observations) && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <label className="text-sm font-semibold block mb-2" style={{ color: colors.text.dark }}>
                    Observaciones
                  </label>
                  <p className="text-sm" style={{ color: colors.text.primary }}>
                    {newPredictions.find(p => p.correction?.observations)?.correction?.observations}
                  </p>
                </div>
              )}
            </div>
          )}
          
          {/* Correcciones Anteriores (predicciones originales) */}
          {hasNewPredictions && previousPredictions.length > 0 && (
            <div className="mb-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-2">
                <label className="text-lg font-semibold" style={{ color: colors.text.dark }}>
                  Correcciones Anteriores ({previousPredictions.length} imágenes originales)
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-base font-medium" style={{ color: colors.text.secondary }}>Fecha:</span>
                  <span className="text-base font-medium" style={{ color: colors.text.primary }}>
                    {record.originalResultDateTime ? formatDateTime(record.originalResultDateTime) : '-'}
                  </span>
                </div>
              </div>
              {renderCorrectionsGrid(previousPredictions)}
              
              {/* Observaciones de las correcciones anteriores */}
              {previousPredictions.some(p => p.correction?.observations) && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <label className="text-sm font-semibold block mb-2" style={{ color: colors.text.dark }}>
                    Observaciones
                  </label>
                  <p className="text-sm" style={{ color: colors.text.primary }}>
                    {previousPredictions.find(p => p.correction?.observations)?.correction?.observations}
                  </p>
                </div>
              )}
            </div>
          )}
          
          {/* Si no hay nuevas predicciones, mostrar todo junto */}
          {!hasNewPredictions && (
            <div className="mb-4">
              <label className="text-sm font-medium block mb-3" style={{ color: colors.text.secondary }}>
                {predictions.length > 1 ? `Correcciones (${predictions.length})` : 'Corrección'}
              </label>
              {renderCorrectionsGrid(newPredictions)}
              
              {/* Observaciones de las correcciones */}
              {newPredictions.some(p => p.correction?.observations) && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <label className="text-sm font-semibold block mb-2" style={{ color: colors.text.dark }}>
                    Observaciones
                  </label>
                  <p className="text-sm" style={{ color: colors.text.primary }}>
                    {newPredictions.find(p => p.correction?.observations)?.correction?.observations}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    // Información del Resultado
    if (record.predictions && record.predictions.length > 0) {
      const hasNewPredictions = record.newPredictionsAdded > 0;
      
      // Separar predicciones en anteriores y nuevas si hay nuevas agregadas
      const previousPredictions = hasNewPredictions 
        ? record.predictions.slice(0, record.predictions.length - record.newPredictionsAdded)
        : [];
      const newPredictions = hasNewPredictions 
        ? record.addedPredictions || record.predictions.slice(-record.newPredictionsAdded)
        : record.predictions;
      
      // Función auxiliar para renderizar un grupo de predicciones
      const renderPredictionsGrid = (predictions, showCorrections = true) => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {predictions.map((prediction, index) => {
            const formattedPrediction = getFormattedClassName(prediction.prediction);
            const generalClass = getGeneralClass(prediction.prediction);
            const predictionBadgeType = getPredictionClassBadgeType(generalClass || prediction.prediction);
            const confidenceBadgeType = getConfidenceBadgeType(prediction.confidencePercentage);
            
            return (
              <div 
                key={prediction.predictionId || index}
                className="border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow"
              >
                {/* Imagen de predicción */}
                <div className="aspect-square bg-gray-100 rounded-md mb-3 overflow-hidden">
                  <PredictionImage
                    imageUrl={prediction.imageUrl}
                    imagePath={prediction.imagePath}
                    alt={`Predicción ${index + 1}`}
                    className="w-full h-full object-cover"
                    showFilename={false}
                  />
                </div>

                {/* Información de la predicción */}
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

                  {/* Predicción Original (siempre se muestra) */}
                  <div>
                    <label className="text-xs font-medium block mb-1" style={{ color: colors.text.secondary }}>
                      {showCorrections && prediction.correction ? 'Predicción Original' : 'Predicción'}
                    </label>
                    <Badge type={predictionBadgeType}>
                      {formattedPrediction}
                    </Badge>
                  </div>
                  
                  {/* Confianza */}
                  <div>
                    <label className="text-xs font-medium block mb-1" style={{ color: colors.text.secondary }}>
                      Confianza
                    </label>
                    <Badge type={confidenceBadgeType}>
                      {formatConfidenceText(prediction.confidencePercentage)}
                    </Badge>
                  </div>

                  {/* Mostrar corrección si existe (debajo de la confianza) */}
                  {showCorrections && prediction.correction && (
                    <div>
                      <label className="text-xs font-medium block mb-1" style={{ color: colors.text.secondary }}>
                        Corregida a
                      </label>
                      <Badge type={getPredictionClassBadgeType(getGeneralClass(prediction.correction.correctedPrediction) || prediction.correction.correctedPrediction)}>
                        {getFormattedClassName(prediction.correction.correctedPrediction)}
                      </Badge>
                    </div>
                  )}
                  
                  {/* Dilución */}
                  <div>
                    <label className="text-xs font-medium block mb-1" style={{ color: colors.text.secondary }}>
                      Dilución
                    </label>
                    <p className="text-sm" style={{ color: colors.text.primary }}>
                      {formatDilution(prediction.dilution)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      );
      
      return (
        <div>
          {/* Resultados Finales (nuevas predicciones agregadas) */}
          {hasNewPredictions && (
            <div className="mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-2">
                <label className="text-lg font-semibold" style={{ color: colors.text.dark }}>
                  Resultados Finales
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-base font-medium" style={{ color: colors.text.secondary }}>Fecha:</span>
                  <span className="text-base font-medium" style={{ color: colors.text.secondary }}>
                    {record.dateTime ? formatDateTime(record.dateTime) : '-'}
                  </span>
                </div>
              </div>
              {renderPredictionsGrid(newPredictions)}
            </div>
          )}
          
          {/* Resultados Anteriores (predicciones originales) */}
          {hasNewPredictions && previousPredictions.length > 0 && (
            <div className="mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-2">
                <label className="text-lg font-semibold" style={{ color: colors.text.dark }}>
                  Resultados Anteriores
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-base font-medium" style={{ color: colors.text.secondary }}>Fecha:</span>
                  <span className="text-base font-medium" style={{ color: colors.text.secondary }}>
                    {record.originalResultDateTime ? formatDateTime(record.originalResultDateTime) : '-'}
                  </span>
                </div>
              </div>
              {renderPredictionsGrid(previousPredictions)}
            </div>
          )}
          
          {/* Si no hay nuevas predicciones, mostrar todo junto */}
          {!hasNewPredictions && (
            <div className="mb-6">
              <label className="text-sm font-medium block mb-3" style={{ color: colors.text.secondary }}>
                Predicciones ({record.predictions.length})
              </label>
              {renderPredictionsGrid(newPredictions)}
            </div>
          )}
          
          {/* Información adicional del resultado */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Estado del resultado - Mostrar el valor en el momento de la actividad */}
            <div>
              <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                Estado del Resultado
              </label>
              <div className="mt-1">
                <Badge type={getValidationBadgeType(
                  record.activityType === 'Crear' 
                    ? (record.fieldChanges?.find(c => c.fieldName === 'status')?.newValue || record.resultStatus)
                    : record.resultStatus
                )}>
                  {formatFieldValue('status', 
                    record.activityType === 'Crear' 
                      ? (record.fieldChanges?.find(c => c.fieldName === 'status')?.newValue || record.resultStatus)
                      : record.resultStatus
                  )}
                </Badge>
              </div>
            </div>
            
            {/* Fecha y hora del resultado - Mostrar el valor en el momento de la actividad */}
            {!hasNewPredictions && (
              <div>
                <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                  Fecha y Hora
                </label>
                <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                  {record.activityType === 'Crear'
                    ? formatDateTime(record.dateTime)
                    : (record.resultDateTime ? formatDateTime(record.resultDateTime) : '-')}
                </p>
              </div>
            )}
            
            {/* Observaciones - Mostrar el valor en el momento de la actividad */}
            {(() => {
              let observationsValue = '';
              if (record.activityType === 'Crear') {
                // En creación, mostrar las observaciones iniciales (del campo nuevo)
                const obsChange = record.fieldChanges?.find(c => c.fieldName === 'observations');
                observationsValue = obsChange?.newValue || '';
              } else {
                // En actualización, mostrar las observaciones actuales
                observationsValue = record.resultObservations || '';
              }
              
              return observationsValue ? (
                <div className="md:col-span-2">
                  <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                    Observaciones del Análisis
                  </label>
                  <p className="text-base mt-1 p-3 bg-gray-50 rounded-md" style={{ color: colors.text.primary }}>
                    {observationsValue}
                  </p>
                </div>
              ) : null;
            })()}
          </div>
        </div>
      );
    }

    return (
      <div className="mt-4">
        <p className="text-sm text-gray-500">
          {entityTypeLabel || 'No hay información disponible'}
        </p>
      </div>
    );
  };

  const getEntityTitle = () => {
    const { patientName, affectedUserName, entityTypeLabel } = record;

    if (affectedUserName) return 'Información del Usuario';
    if (entityTypeLabel === 'Corrección') return 'Información de la Corrección';
    if (record.predictions && record.predictions.length > 0) return 'Información del Resultado';
    return 'Información de la Entidad';
  };

  const renderFieldChanges = () => {
    const { fieldChanges, activityType } = record;

    // Filtrar campos que no queremos mostrar (IDs y campos del paciente)
    const filteredChanges = fieldChanges?.filter(change =>
      change.fieldName !== 'patientId' &&
      change.fieldLabel !== 'ID del paciente' &&
      change.fieldName !== 'predictionId' &&
      change.fieldName !== 'resultId' &&
      change.fieldName !== 'userId' &&
      change.fieldName !== 'correctedResultId' &&
      // Filtrar todos los campos del paciente
      change.fieldName !== 'patientFullName' &&
      change.fieldName !== 'patientDocumentType' &&
      change.fieldName !== 'patientDocumentNumber' &&
      change.fieldName !== 'patientGender' &&
      change.fieldName !== 'patientDateOfBirth' &&
      change.fieldName !== 'patientEmail' &&
      change.fieldName !== 'patientPhonePrefix' &&
      change.fieldName !== 'patientPhoneNumber'
    ) || [];

    // Detectar si hay corrections en los datos (no en fieldChanges, sino en record.predictions)
    const hasCorrectionsData = record.predictions && record.predictions.length > 0 && 
                                record.predictions.some(pred => pred.correction);

    if (filteredChanges.length === 0 && !hasCorrectionsData) {
      return (
        <div className="text-sm text-gray-500 text-center py-4 bg-gray-50 rounded-lg">
          {activityType === 'Crear'
            ? 'Esta es una actividad de creación. Toda la información se encuentra en la sección anterior.'
            : activityType === 'Eliminar'
            ? 'Esta es una actividad de eliminación. La información eliminada se encuentra en la sección anterior.'
            : 'No hay cambios de campos específicos registrados para esta actividad'}
        </div>
      );
    }

    // Detectar si hay originalPrediction y correctedPrediction para agruparlas
    const originalPredChange = filteredChanges.find(c => c.fieldName === 'originalPrediction');
    const correctedPredChange = filteredChanges.find(c => c.fieldName === 'correctedPrediction');
    const shouldGroupPredictions = originalPredChange && correctedPredChange;

    // Filtrar para excluir las predicciones si se van a agrupar y el campo 'corrections' crudo
    const otherChanges = filteredChanges.filter(c => {
      if (shouldGroupPredictions && (c.fieldName === 'originalPrediction' || c.fieldName === 'correctedPrediction')) {
        return false;
      }
      if (c.fieldName === 'corrections') {
        return false; // Lo renderizaremos custom
      }
      return true;
    });

    return (
      <div className="space-y-3">
        {/* 1. CORRECCIONES PRIMERO - Renderizar correcciones individuales si existen */}
        {hasCorrectionsData && record.predictions.filter(pred => pred.correction).map((prediction, index) => {
          const formattedOriginal = getFormattedClassName(prediction.prediction);
          const formattedCorrected = getFormattedClassName(prediction.correction.correctedPrediction);
          const fileName = prediction.imagePath ? extractShortFilename(prediction.imagePath) : `Imagen ${index + 1}`;

          return (
            <div 
              key={prediction.predictionId || index}
              className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
              style={{ borderColor: colors.border.light }}
            >
              {/* Encabezado del campo */}
              <div 
                className="px-4 py-2 border-b"
                style={{ 
                  backgroundColor: '#F9FAFB',
                  borderColor: colors.border.light 
                }}
              >
                <h5 className="text-sm font-semibold" style={{ color: colors.text.dark }}>
                  Corrección - {fileName}
                </h5>
              </div>
              
              {/* Valores anterior y actual */}
              <div className="grid grid-cols-1 md:grid-cols-2 divide-x divide-y md:divide-y-0" style={{ borderColor: colors.border.light }}>
                <div className="px-4 py-3 bg-red-50">
                  <label className="text-xs font-medium uppercase tracking-wide flex items-center gap-1.5" style={{ color: colors.primary.red }}>
                    <span className="inline-block w-2 h-2 rounded-full bg-red-400"></span>
                    Predicción Original
                  </label>
                  <p className="text-sm mt-2 font-medium min-h-[24px]">
                    <span className="text-red-600">
                      {formattedOriginal}
                    </span>
                  </p>
                </div>
                <div className="px-4 py-3 bg-green-50">
                  <label className="text-xs font-medium uppercase tracking-wide flex items-center gap-1.5" style={{ color: '#059669' }}>
                    <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
                    Corregida a
                  </label>
                  <p className="text-sm mt-2 font-medium min-h-[24px]">
                    <span className="text-green-600 font-semibold">
                      {formattedCorrected}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          );
        })}

        {/* 2. Renderizar predicciones agrupadas si existen (para correcciones simples) */}
        {shouldGroupPredictions && (
          <div 
            className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
            style={{ borderColor: colors.border.light }}
          >
            {/* Encabezado del campo */}
            <div 
              className="px-4 py-2 border-b"
              style={{ 
                backgroundColor: '#F9FAFB',
                borderColor: colors.border.light 
              }}
            >
              <h5 className="text-sm font-semibold" style={{ color: colors.text.dark }}>
                Corrección de Predicción
              </h5>
            </div>
            
            {/* Valores en una sola fila: Original (izquierda) y Corregida (derecha) */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-x divide-y md:divide-y-0" style={{ borderColor: colors.border.light }}>
              {/* Predicción Original */}
              <div className="px-4 py-3 bg-red-50">
                <label className="text-xs font-medium uppercase tracking-wide flex items-center gap-1.5" style={{ color: colors.primary.red }}>
                  <span className="inline-block w-2 h-2 rounded-full bg-red-400"></span>
                  Predicción Original
                </label>
                <p className="text-sm mt-2 font-medium min-h-[24px]">
                  <span className="text-red-600">
                    {formatFieldValue('originalPrediction', originalPredChange.newValue)}
                  </span>
                </p>
              </div>
              {/* Predicción Corregida */}
              <div className="px-4 py-3 bg-green-50">
                <label className="text-xs font-medium uppercase tracking-wide flex items-center gap-1.5" style={{ color: '#059669' }}>
                  <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
                  Predicción Corregida
                </label>
                <p className="text-sm mt-2 font-medium min-h-[24px]">
                  <span className="text-green-600 font-semibold">
                    {formatFieldValue('correctedPrediction', correctedPredChange.newValue)}
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 3. Renderizar los demás cambios de campos al final */}
        {otherChanges.map((change, index) => {
          const isCreation = !change.previousValue && change.newValue;
          const isDeletion = change.previousValue && !change.newValue;
          const isUpdate = change.previousValue && change.newValue;
          
          // Formatear valores usando la función centralizada
          const formattedPreviousValue = formatFieldValue(change.fieldName, change.previousValue);
          const formattedNewValue = formatFieldValue(change.fieldName, change.newValue);
          
          return (
            <div 
              key={index}
              className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
              style={{ borderColor: colors.border.light }}
            >
              {/* Encabezado del campo */}
              <div 
                className="px-4 py-2 border-b"
                style={{ 
                  backgroundColor: '#F9FAFB',
                  borderColor: colors.border.light 
                }}
              >
                <h5 className="text-sm font-semibold" style={{ color: colors.text.dark }}>
                  {change.fieldLabel || change.fieldName}
                </h5>
              </div>
              
              {/* Valores anterior y actual */}
              <div className="grid grid-cols-1 md:grid-cols-2 divide-x divide-y md:divide-y-0" style={{ borderColor: colors.border.light }}>
                <div className="px-4 py-3 bg-red-50">
                  <label className="text-xs font-medium uppercase tracking-wide flex items-center gap-1.5" style={{ color: colors.primary.red }}>
                    <span className="inline-block w-2 h-2 rounded-full bg-red-400"></span>
                    Valor Anterior
                  </label>
                  <p className="text-sm mt-2 font-medium min-h-[24px]">
                    <span className={isDeletion ? 'line-through text-red-600' : 'text-red-600'}>
                      {formattedPreviousValue}
                    </span>
                  </p>
                </div>
                <div className="px-4 py-3 bg-green-50">
                  <label className="text-xs font-medium uppercase tracking-wide flex items-center gap-1.5" style={{ color: '#059669' }}>
                    <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
                    Valor Actual
                  </label>
                  <p className="text-sm mt-2 font-medium min-h-[24px]">
                    <span className="text-green-600 font-semibold">
                      {formattedNewValue}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <ModalBase
      isOpen={!!record}
      onClose={onClose}
      title="Detalles del Registro"
      subtitle="Información completa de la actividad"
      icon={FileText}
      footer={
        <div className="flex justify-end">
          <Button variant="primary" size="medium" onClick={onClose} disabled={isLoading}>
            Cerrar
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner size="lg" type="circle" color="red" />
        </div>
      ) : (
        <div className="px-8 py-6">
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-5 rounded-full" style={{ backgroundColor: colors.primary.red }} />
              <h4 className="text-lg font-semibold" style={{ color: colors.text.dark }}>
                Información General
              </h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                  Fecha y Hora
                </label>
                <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                  {formatDateTime(record.dateTime)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                  Tipo de Actividad
                </label>
                <div className="mt-1">
                  <Badge type={record.activityType === 'Crear' ? 'success' : record.activityType === 'Actualizar' ? 'info' : 'warning'}>
                    {record.activityType || 'Sin especificar'}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-5 rounded-full" style={{ backgroundColor: colors.primary.red }} />
              <h4 className="text-lg font-semibold" style={{ color: colors.text.dark }}>
                Usuario que realizó la actividad
              </h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                  Nombre del Usuario
                </label>
                <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                  {record.userName || '-'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                  Rol
                </label>
                <div className="mt-1">
                  <span 
                    className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border"
                    style={{ 
                      backgroundColor: getRoleBadgeStyle(record.userRole).background,
                      color: getRoleBadgeStyle(record.userRole).text,
                      borderColor: getRoleBadgeStyle(record.userRole).border
                    }}
                  >
                    {formatRoleBackendToFrontend(record.userRole) || '-'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Información del paciente asociado si existe */}
          {record.patientName && (
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-5 rounded-full" style={{ backgroundColor: colors.primary.red }} />
                <h4 className="text-lg font-semibold" style={{ color: colors.text.dark }}>
                  Información del Paciente
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                    Nombre Completo
                  </label>
                  <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                    {record.patientName || '-'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                    Tipo de Documento
                  </label>
                  <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                    {record.patientDocumentType || '-'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                    Número de Documento
                  </label>
                  <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                    {record.patientDocument || '-'}
                  </p>
                </div>
                {record.patientGender && (
                  <div>
                    <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                      Género
                    </label>
                    <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                      {formatFieldValue('gender', record.patientGender)}
                    </p>
                  </div>
                )}
                {record.patientDateOfBirth && (
                  <div>
                    <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                      Fecha de Nacimiento
                    </label>
                    <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                      {formatFieldValue('birthDate', record.patientDateOfBirth)}
                    </p>
                  </div>
                )}
                {record.patientEmail && (
                  <div>
                    <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                      Correo Electrónico
                    </label>
                    <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                      {record.patientEmail}
                    </p>
                  </div>
                )}
                {(record.patientPhonePrefix || record.patientPhoneNumber) && (
                  <div>
                    <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                      Teléfono
                    </label>
                    <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                      {record.patientPhonePrefix && record.patientPhoneNumber 
                        ? `${record.patientPhonePrefix} ${record.patientPhoneNumber}`
                        : record.patientPhoneNumber || '-'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Información de la entidad afectada (dinámica) */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-5 rounded-full" style={{ backgroundColor: colors.primary.red }} />
              <h4 className="text-lg font-semibold" style={{ color: colors.text.dark }}>
                {getEntityTitle()}
              </h4>
            </div>
            {renderEntityInfo()}
          </div>

          {/* Detalles de la Actividad (campos modificados) */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-5 rounded-full" style={{ backgroundColor: colors.primary.red }} />
              <h4 className="text-lg font-semibold" style={{ color: colors.text.dark }}>
                Detalles de la Actividad
              </h4>
            </div>
            
            {/* Subsecciones para cada campo modificado */}
            {renderFieldChanges()}
          </div>
        </div>
      )}
    </ModalBase>
  );
};

export default RecordDetailModal;
