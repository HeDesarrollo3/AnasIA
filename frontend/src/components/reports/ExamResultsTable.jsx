import React from 'react';
import { colors } from '../../config/colors';
import ExamTable from '../common/ExamTable';
import ReportActions from '../common/ReportActions';

/**
 * Componente para mostrar la tabla de resultados de reportes médicos
 * Reutiliza ExamTable con configuración específica para resultados de búsqueda de reportes
 */
const ExamResultsTable = ({ 
  results = [], 
  isLoading = false, 
  onViewReport,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  totalItems = 0,
  itemsPerPage = 5
}) => {
  // Configuración de columnas para resultados de reportes
  const columns = [
    {
      label: 'Nombre del paciente',
      field: 'patientName',
      align: 'text-left'
    },
    {
      label: 'Documento',
      field: 'patientDocument',
      align: 'text-center'
    },
    {
      label: 'Teléfono/Correo',
      align: 'text-center',
      render: (report) => (
        <div className="flex flex-col items-center gap-1">
          {report.patientEmail && report.patientPhoneNumber ? (
            <>
              <div className="text-sm truncate" style={{ color: colors.text.dark }}>
                {report.patientEmail}
              </div>
              <div className="text-sm truncate" style={{ color: colors.text.secondary }}>
                {report.patientPhonePrefix} {report.patientPhoneNumber}
              </div>
            </>
          ) : report.patientEmail ? (
            <div className="text-sm truncate" style={{ color: colors.text.dark }}>
              {report.patientEmail}
            </div>
          ) : report.patientPhoneNumber ? (
            <div className="text-sm truncate" style={{ color: colors.text.dark }}>
              {report.patientPhonePrefix} {report.patientPhoneNumber}
            </div>
          ) : (
            <div className="text-sm" style={{ color: colors.text.secondary }}>
              -
            </div>
          )}
        </div>
      )
    },
    {
      label: 'Fecha y hora',
      field: 'dateTime',
      align: 'text-center'
    }
  ];

  return (
    <ExamTable
      exams={results}
      isLoading={isLoading}
      title="Resultados de la búsqueda"
      showPagination={true}
      emptyMessage="No se encontraron resultados que coincidan con su búsqueda."
      columns={columns}
      pagination={{
        currentPage,
        totalPages,
        totalItems,
        itemsPerPage
      }}
      onPageChange={onPageChange}
      renderActions={(report) => (
        <ReportActions 
          exam={report}
          onViewReport={onViewReport}
          showDownload={false}
        />
      )}
    />
  );
};

export default ExamResultsTable;