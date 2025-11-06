import React from 'react';
import { colors } from '../../config/colors';
import { formatDateTime } from '../../services/utils/traceabilityUtils';
import ExamTable from '../common/ExamTable';
import ReportActions from '../common/ReportActions';

/**
 * Componente para mostrar las búsquedas recientes de pacientes
 * Se muestra al ingresar a la interfaz de reportes
 * Reutiliza ExamTable con la misma estructura que exámenes pendientes
 */
const RecentSearchesTable = ({ recentSearches = [], onViewReport }) => {
  // Configuración de columnas igual a exámenes pendientes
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
      render: (exam) => (
        <div className="flex flex-col items-center gap-1">
          {exam.patientEmail && exam.patientPhoneNumber ? (
            <>
              <div className="text-sm truncate" style={{ color: colors.text.dark }}>
                {exam.patientEmail}
              </div>
              <div className="text-sm truncate" style={{ color: colors.text.secondary }}>
                {exam.patientPhonePrefix || '+57'} {exam.patientPhoneNumber}
              </div>
            </>
          ) : exam.patientEmail ? (
            <div className="text-sm truncate" style={{ color: colors.text.dark }}>
              {exam.patientEmail}
            </div>
          ) : exam.patientPhoneNumber ? (
            <div className="text-sm truncate" style={{ color: colors.text.dark }}>
              {exam.patientPhonePrefix || '+57'} {exam.patientPhoneNumber}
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
      label: 'Fecha y Hora',
      align: 'text-center',
      render: (exam) => formatDateTime(exam.dateTime)
    }
  ];

  return (
    <ExamTable
      exams={recentSearches}
      title="Búsquedas Recientes"
      subtitle="Últimos exámenes consultados en el sistema"
      showPagination={false}
      emptyMessage="No hay búsquedas recientes disponibles."
      columns={columns}
      renderActions={(exam) => (
        <ReportActions 
          exam={exam}
          onViewReport={onViewReport}
          showDownload={false}
        />
      )}
    />
  );
};

export default RecentSearchesTable;