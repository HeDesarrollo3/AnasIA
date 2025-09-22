import React from 'react';
import Button from '../ui/Button';

/**
 * Componente reutilizable para acciones de reportes en tablas
 * Utiliza el componente Button existente para mantener consistencia
 */
const ReportActions = ({ exam, onViewReport, onDownloadReport }) => {
  return (
    <div className="flex space-x-2 justify-center">
      <Button
        variant="primary"
        size="table"
        onClick={() => onViewReport && onViewReport(exam)}
      >
        Ver reporte
      </Button>
      
      <Button
        variant="secondary"
        size="table"
        onClick={() => onDownloadReport && onDownloadReport(exam)}
      >
        Descargar
      </Button>
    </div>
  );
};

export default ReportActions;