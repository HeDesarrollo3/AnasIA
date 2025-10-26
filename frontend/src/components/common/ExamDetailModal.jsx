import React from 'react';
import { colors } from '../../config/colors';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import ResultWithPattern from '../ui/ResultWithPattern';

/**
 * Modal para mostrar los detalles completos de un examen pendiente de verificación
 * Componente reutilizable que sigue el principio DRY
 */
const ExamDetailModal = ({ exam, onClose, onVerify }) => {
  if (!exam) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div 
          className="flex justify-between items-center p-6 border-b"
          style={{ borderColor: colors.border.light }}
        >
          <div>
            <h3 
              className="text-2xl font-bold"
              style={{ color: colors.primary.red }}
            >
              Detalles del Examen
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Examen pendiente de verificación profesional
            </p>
          </div>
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
          {/* Información del Examen */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-700 mb-4">
              Información General
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">Fecha y Hora</label>
                <p className="text-gray-700 font-medium">{exam.dateTime}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Tipo de Prueba</label>
                <div className="mt-1">
                  <span className="text-sm text-gray-700 font-medium">
                    {exam.testType}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Información del Paciente */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-700 mb-4">
              Información del Paciente
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">Nombre Completo</label>
                <p className="text-gray-700 font-medium">{exam.patientName}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Cédula</label>
                <p className="text-gray-700 font-medium">{exam.cedula}</p>
              </div>
            </div>
          </div>

          {/* Resultado de la Clasificación */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-700 mb-4">
              Resultado de la Clasificación
            </h4>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <label className="text-sm text-gray-500 block mb-2">Patrón Detectado</label>
                  <p className="text-lg font-semibold text-gray-700">
                    {exam.pattern}
                  </p>
                </div>
                <div className="text-center">
                  <label className="text-sm text-gray-500 block mb-2">Resultado</label>
                  <Badge type={exam.resultType}>
                    {exam.result}
                  </Badge>
                </div>
                <div className="text-center">
                  <label className="text-sm text-gray-500 block mb-2">Confianza</label>
                  <div className="flex items-center justify-center">
                    <div className="relative w-16 h-16">
                      <svg className="transform -rotate-90 w-16 h-16">
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          stroke="#e5e7eb"
                          strokeWidth="6"
                          fill="none"
                        />
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          stroke={exam.confidence >= 90 ? '#10b981' : exam.confidence >= 80 ? '#f59e0b' : '#ef4444'}
                          strokeWidth="6"
                          fill="none"
                          strokeDasharray={`${(exam.confidence / 100) * 175.93} 175.93`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-bold text-gray-700">{exam.confidence}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Imágenes Analizadas */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-700 mb-4">
              Imágenes Analizadas
            </h4>
            {exam.images && exam.images.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {exam.images.map((image, index) => (
                  <div 
                    key={index} 
                    className="relative border border-gray-200 rounded-lg p-2 hover:shadow-md transition-shadow"
                  >
                    <div className="aspect-square bg-gray-100 rounded-md mb-2 overflow-hidden">
                      <img
                        src={image.url || image}
                        alt={`Imagen ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2U1ZTdlYiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE4IiBmaWxsPSIjOWNhM2FmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+SW1hZ2VuIG5vIGRpc3BvbmlibGU8L3RleHQ+PC9zdmc+';
                        }}
                      />
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-700 font-medium">
                        Imagen {index + 1}
                      </p>
                      {image.name && (
                        <p className="text-xs text-gray-500 truncate" title={image.name}>
                          {image.name}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  className="h-12 w-12 mx-auto mb-3 text-gray-400" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth="1" 
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
                  />
                </svg>
                <p className="text-gray-500 text-sm">
                  No hay imágenes disponibles para este examen
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer con acciones */}
        <div 
          className="flex justify-end gap-3 p-6 border-t bg-gray-50"
          style={{ borderColor: colors.border.light }}
        >
          <Button
            variant="secondary"
            onClick={onClose}
          >
            Cerrar
          </Button>
          {onVerify && (
            <Button
              variant="primary"
              onClick={() => {
                onVerify(exam.id);
                onClose();
              }}
            >
              Verificar Examen
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExamDetailModal;
