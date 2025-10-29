import React from 'react';
import { colors } from '../../config/colors';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import ModalBase from '../ui/ModalBase';
import ResultWithPattern from '../ui/ResultWithPattern';
import { FileText } from 'lucide-react';

/**
 * Modal para mostrar los detalles completos de un examen pendiente de verificación
 * Usa el diseño base reutilizable
 */
const ExamDetailModal = ({ exam, onClose, onVerify }) => {
  if (!exam) return null;

  return (
    <ModalBase
      isOpen={!!exam}
      onClose={onClose}
      title="Detalles del Examen"
      subtitle="Examen pendiente de verificación profesional"
      icon={FileText}
      maxWidth="max-w-4xl"
      footer={
        <div className="flex justify-end gap-3">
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
      }
    >
      <div className="px-8 py-6">
        {/* Información del Examen */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div 
              className="w-1 h-5 rounded-full"
              style={{ backgroundColor: colors.primary.red }}
            />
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
                {exam.dateTime}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                Tipo de Prueba
              </label>
              <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                {exam.testType}
              </p>
            </div>
          </div>
        </div>

        {/* Información del Paciente */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div 
              className="w-1 h-5 rounded-full"
              style={{ backgroundColor: colors.primary.red }}
            />
            <h4 className="text-lg font-semibold" style={{ color: colors.text.dark }}>
              Información del Paciente
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                Nombre Completo
              </label>
              <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                {exam.patientName}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium" style={{ color: colors.text.secondary }}>
                Cédula
              </label>
              <p className="text-base mt-1" style={{ color: colors.text.primary }}>
                {exam.cedula}
              </p>
            </div>
          </div>
        </div>

        {/* Resultado de la Clasificación */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div 
              className="w-1 h-5 rounded-full"
              style={{ backgroundColor: colors.primary.red }}
            />
            <h4 className="text-lg font-semibold" style={{ color: colors.text.dark }}>
              Resultado de la Clasificación
            </h4>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <label className="text-sm font-medium block mb-2" style={{ color: colors.text.secondary }}>
                  Patrón Detectado
                </label>
                <p className="text-lg font-semibold" style={{ color: colors.text.primary }}>
                  {exam.pattern}
                </p>
              </div>
              <div className="text-center">
                <label className="text-sm font-medium block mb-2" style={{ color: colors.text.secondary }}>
                  Resultado
                </label>
                <Badge type={exam.resultType}>
                  {exam.result}
                </Badge>
              </div>
              <div className="text-center">
                <label className="text-sm font-medium block mb-2" style={{ color: colors.text.secondary }}>
                  Confianza
                </label>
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
                      <span className="text-sm font-bold" style={{ color: colors.text.primary }}>
                        {exam.confidence}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Imágenes Analizadas */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div 
              className="w-1 h-5 rounded-full"
              style={{ backgroundColor: colors.primary.red }}
            />
            <h4 className="text-lg font-semibold" style={{ color: colors.text.dark }}>
              Imágenes Analizadas
            </h4>
          </div>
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
                    <p className="text-sm font-medium" style={{ color: colors.text.primary }}>
                      Imagen {index + 1}
                    </p>
                    {image.name && (
                      <p className="text-xs truncate" style={{ color: colors.text.secondary }} title={image.name}>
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
              <p className="text-sm" style={{ color: colors.text.secondary }}>
                No hay imágenes disponibles para este examen
              </p>
            </div>
          )}
        </div>
      </div>
    </ModalBase>
  );
};

export default ExamDetailModal;
