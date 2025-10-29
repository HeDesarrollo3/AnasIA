import React from 'react';
import { colors } from '../../config/colors';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import ModalBase from '../ui/ModalBase';
import LoadingSpinner from '../ui/LoadingSpinner';
import { FileText } from 'lucide-react';
import { 
  formatDateTime, 
  getResultBadgeType, 
  getValidationBadgeType 
} from '../../services/utils/traceabilityUtils';

const RecordDetailModal = ({ record, onClose, isLoading }) => {
  if (!record) return null;

  const renderEntityInfo = () => {
    const { entityTypeLabel, patientName, affectedUserName, resultPrediction } = record;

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
            <p className="text-base mt-1" style={{ color: colors.text.primary }}>
              {record.patientDocumentType || '-'}
            </p>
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
              Cargo
            </label>
            <p className="text-base mt-1" style={{ color: colors.text.primary }}>
              {record.affectedUserRole || '-'}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
              Correo
            </label>
            <p className="text-base mt-1" style={{ color: colors.text.primary }}>
              {record.affectedUserEmail || '-'}
            </p>
          </div>
        </div>
      );
    }

    if (resultPrediction) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
              Predicción
            </label>
            <div className="mt-1">
              <Badge type={getResultBadgeType(record.resultPrediction, record.resultConfidence)}>
                {record.resultPrediction || '-'}
              </Badge>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
              Porcentaje de Confianza
            </label>
            <p className="text-base mt-1" style={{ color: colors.text.primary }}>
              {record.resultConfidence ? `${record.resultConfidence}%` : '-'}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
              Status
            </label>
            <div className="mt-1">
              <Badge type={getValidationBadgeType(record.resultStatus)}>
                {record.resultStatus || '-'}
              </Badge>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
              Fecha y Hora
            </label>
            <p className="text-base mt-1" style={{ color: colors.text.primary }}>
              {record.resultDateTime ? formatDateTime(record.resultDateTime) : '-'}
            </p>
          </div>
          {record.resultObservations && (
            <div className="md:col-span-2">
              <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                Observaciones
              </label>
              <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                {record.resultObservations}
              </p>
            </div>
          )}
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
    const { patientName, affectedUserName, resultPrediction } = record;
    
    if (patientName) return 'Información del Paciente';
    if (affectedUserName) return 'Información del Usuario';
    if (resultPrediction) return 'Información del Resultado';
    return 'Información de la Entidad';
  };

  const renderFieldChanges = () => {
    const { fieldChanges } = record;

    if (!fieldChanges || fieldChanges.length === 0) {
      return (
        <div className="text-sm text-gray-500 text-center py-4 bg-gray-50 rounded-lg">
          No hay cambios registrados para esta actividad
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {fieldChanges.map((change, index) => (
          <div 
            key={index}
            className="border rounded-lg overflow-hidden"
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
            <div className="grid grid-cols-1 md:grid-cols-2 divide-x" style={{ borderColor: colors.border.light }}>
              <div className="px-4 py-3">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Valor Anterior
                </label>
                <p className="text-sm mt-1.5 font-medium" style={{ color: colors.text.primary }}>
                  {change.previousValue || <span className="text-gray-400 italic">Sin valor</span>}
                </p>
              </div>
              <div className="px-4 py-3">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Valor Actual
                </label>
                <p className="text-sm mt-1.5 font-medium" style={{ color: colors.text.primary }}>
                  {change.newValue || <span className="text-gray-400 italic">Sin valor</span>}
                </p>
              </div>
            </div>
          </div>
        ))}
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
                  Cargo
                </label>
                <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                  {record.userRole || '-'}
                </p>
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
