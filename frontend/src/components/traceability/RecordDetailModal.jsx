import React from 'react';
import { colors } from '../../config/colors';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { 
  formatDateTime, 
  getResultBadgeType, 
  formatResult,
  getValidationStatus,
  getValidationBadgeType 
} from '../../services/utils/traceabilityUtils';

/**
 * Modal para mostrar detalles completos de un registro de trazabilidad
 * Muestra información detallada del registro seleccionado
 */
const RecordDetailModal = ({ record, onClose }) => {
  if (!record) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div 
          className="flex justify-between items-center p-6 border-b"
          style={{ borderColor: colors.border.light }}
        >
          <h3 
            className="text-2xl font-bold"
            style={{ color: colors.primary.red }}
          >
            Detalles del Registro
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-6 w-6" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth="2" 
                d="M6 18L18 6M6 6l12 12" 
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Información del registro */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-700 mb-4">
              Información del Registro
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">ID de Registro</label>
                <p className="text-gray-700 font-medium">{record.id}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Fecha y Hora</label>
                <p className="text-gray-700 font-medium">
                  {formatDateTime(record.dateTime)}
                </p>
              </div>
            </div>
          </div>

          {/* Información del usuario */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-700 mb-4">
              Usuario que realizó la prueba
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">Nombre</label>
                <p className="text-gray-700 font-medium">{record.userName}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">ID de Usuario</label>
                <p className="text-gray-700 font-medium">{record.userId}</p>
              </div>
            </div>
          </div>

          {/* Información del paciente */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-700 mb-4">
              Información del Paciente
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">Nombre</label>
                <p className="text-gray-700 font-medium">{record.patientName}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Documento</label>
                <p className="text-gray-700 font-medium">{record.patientDocument}</p>
              </div>
            </div>
          </div>

          {/* Información de la prueba */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-700 mb-4">
              Detalles de la Prueba
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">Tipo de Prueba</label>
                <div className="mt-1">
                  <Badge 
                    type={record.testType === "ANA's" ? 'info' : 'warning'}
                  >
                    {record.testType}
                  </Badge>
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-500">Resultado</label>
                <div className="mt-1">
                  <Badge 
                    type={getResultBadgeType(record.result, record.confidence)}
                  >
                    {formatResult(record.result, record.confidence)}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Información de validación */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-700 mb-4">
              Estado de Validación
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">Estado</label>
                <div className="mt-1">
                  <Badge 
                    type={getValidationBadgeType(record.validated)}
                  >
                    {getValidationStatus(record.validated)}
                  </Badge>
                </div>
              </div>
              {record.validated && (
                <>
                  <div>
                    <label className="text-sm text-gray-500">Validado por</label>
                    <p className="text-gray-700 font-medium">
                      {record.validatedBy || '-'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Fecha de validación</label>
                    <p className="text-gray-700 font-medium">
                      {record.validationDate 
                        ? formatDateTime(record.validationDate) 
                        : '-'
                      }
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Observaciones */}
          {record.observations && (
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-gray-700 mb-4">
                Observaciones
              </h4>
              <div 
                className="p-4 rounded-lg"
                style={{ backgroundColor: colors.background.lightGray }}
              >
                <p className="text-gray-700">{record.observations}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div 
          className="flex justify-end p-6 border-t"
          style={{ borderColor: colors.border.light }}
        >
          <Button
            variant="primary"
            size="medium"
            onClick={onClose}
          >
            Cerrar
          </Button>
        </div>
      </div>
    </div>
  );
};

export default RecordDetailModal;
