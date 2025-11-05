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
    const { entityTypeLabel, patientName, affectedUserName } = record;

    // Información del Paciente
    if (patientName) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
              Nombre del Paciente
            </label>
            <p className="text-base mt-1" style={{ color: colors.text.primary }}>
              {record.patientName || '-'}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
              Tipo de Documento
            </label>
            <div className="mt-1">
              <Badge type="neutral">
                {formatFieldValue('documentType', record.patientDocumentType)}
              </Badge>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
              Documento
            </label>
            <p className="text-base mt-1" style={{ color: colors.text.primary }}>
              {record.patientDocument || '-'}
            </p>
          </div>
        </div>
      );
    }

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

    // Información del Resultado
    if (record.predictions && record.predictions.length > 0) {
      return (
        <div>
          {/* Predicciones con imágenes */}
          <div className="mb-6">
            <label className="text-sm font-medium block mb-3" style={{ color: colors.text.secondary }}>
              Predicciones ({record.predictions.length})
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {record.predictions.map((prediction, index) => {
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

                      <div>
                        <label className="text-xs font-medium block mb-1" style={{ color: colors.text.secondary }}>
                          Predicción
                        </label>
                        <Badge type={predictionBadgeType}>
                          {formattedPrediction}
                        </Badge>
                      </div>
                      
                      <div>
                        <label className="text-xs font-medium block mb-1" style={{ color: colors.text.secondary }}>
                          Confianza
                        </label>
                        <Badge type={confidenceBadgeType}>
                          {formatConfidenceText(prediction.confidencePercentage)}
                        </Badge>
                      </div>
                      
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
          </div>
          
          {/* Información adicional del resultado */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Estado del resultado */}
            <div>
              <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                Estado del Resultado
              </label>
              <div className="mt-1">
                <Badge type={getValidationBadgeType(record.resultStatus)}>
                  {formatFieldValue('status', record.resultStatus)}
                </Badge>
              </div>
            </div>
            
            {/* Fecha y hora */}
            <div>
              <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                Fecha y Hora
              </label>
              <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                {record.resultDateTime ? formatDateTime(record.resultDateTime) : '-'}
              </p>
            </div>
            
            {/* Observaciones */}
            {record.resultObservations && (
              <div className="md:col-span-2">
                <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                  Observaciones del Análisis
                </label>
                <p className="text-base mt-1 p-3 bg-gray-50 rounded-md" style={{ color: colors.text.primary }}>
                  {record.resultObservations}
                </p>
              </div>
            )}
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
    const { patientName, affectedUserName } = record;

    if (patientName) return 'Información del Paciente';
    if (affectedUserName) return 'Información del Usuario';
    if (record.predictions && record.predictions.length > 0) return 'Información del Resultado';
    return 'Información de la Entidad';
  };

  const renderFieldChanges = () => {
    const { fieldChanges, activityType } = record;

    // Filtrar campos que no queremos mostrar (como patientId)
    const filteredChanges = fieldChanges?.filter(change =>
      change.fieldName !== 'patientId' &&
      change.fieldLabel !== 'ID del paciente'
    ) || [];

    if (filteredChanges.length === 0) {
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

    return (
      <div className="space-y-3">
        {filteredChanges.map((change, index) => {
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
                className="px-4 py-2 border-b flex items-center justify-between"
                style={{ 
                  backgroundColor: '#F9FAFB',
                  borderColor: colors.border.light 
                }}
              >
                <h5 className="text-sm font-semibold" style={{ color: colors.text.dark }}>
                  {change.fieldLabel || change.fieldName}
                </h5>
                {isCreation && <Badge type="success" size="sm">Nuevo</Badge>}
                {isDeletion && <Badge type="danger" size="sm">Eliminado</Badge>}
                {isUpdate && <Badge type="info" size="sm">Modificado</Badge>}
              </div>
              
              {/* Valores anterior y actual */}
              <div className="grid grid-cols-1 md:grid-cols-2 divide-x divide-y md:divide-y-0" style={{ borderColor: colors.border.light }}>
                <div className="px-4 py-3 bg-red-50">
                  <label className="text-xs font-medium uppercase tracking-wide flex items-center gap-1.5" style={{ color: colors.primary.red }}>
                    <span className="inline-block w-2 h-2 rounded-full bg-red-400"></span>
                    Valor Anterior
                  </label>
                  <p className="text-sm mt-2 font-medium min-h-[24px]" style={{ color: colors.text.primary }}>
                    <span className={isDeletion ? 'line-through text-red-600' : ''}>
                      {formattedPreviousValue}
                    </span>
                  </p>
                </div>
                <div className="px-4 py-3 bg-green-50">
                  <label className="text-xs font-medium uppercase tracking-wide flex items-center gap-1.5" style={{ color: '#059669' }}>
                    <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
                    Valor Actual
                  </label>
                  <p className="text-sm mt-2 font-medium min-h-[24px]" style={{ color: colors.text.primary }}>
                    <span className={isCreation ? 'text-green-600 font-semibold' : ''}>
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
