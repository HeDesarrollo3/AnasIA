import React from 'react';
import Button from '../ui/Button';

/**
 * Componente reutilizable para acciones de reportes en tablas
 * Utiliza el componente Button existente para mantener consistencia
 * 
 * @param {Object} exam - Datos del examen
 * @param {Function} onViewReport - Callback para ver reporte
 * @param {Function} onDownloadReport - Callback para descargar reporte
 * @param {boolean} showDownload - Si se debe mostrar el botón de descarga (por defecto true)
 */
const ReportActions = ({ 
  exam, 
  onViewReport, 
  onDownloadReport, 
  showDownload = true 
}) => {
  return (
    <div className="flex space-x-2 justify-center">
      <Button
        variant="primary"
        size="table"
        onClick={() => onViewReport && onViewReport(exam)}
      >
        Ver reporte
      </Button>
      
      {showDownload && (
        <Button
          variant="secondary"
          size="table"
          onClick={() => onDownloadReport && onDownloadReport(exam)}
        >
          Descargar
        </Button>
      )}
    </div>
  );
};

export default ReportActions;