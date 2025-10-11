import React from 'react';
import { colors } from '../../config/colors';
import { formatDate } from '../../services/utils/examUtils';
import ResultWithPattern from '../ui/ResultWithPattern';
import ReportActions from '../common/ReportActions';
import EmptyState from '../ui/EmptyState';
import Pagination from '../ui/Pagination';

/**
 * Componente para mostrar la tabla de resultados de exámenes
 * Replica la tabla del template HTML original con componentes reutilizables
 */
const ExamResultsTable = ({ 
  results = [], 
  isLoading = false, 
  onViewReport, 
  onDownloadReport,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  totalItems = 0,
  itemsPerPage = 5
}) => {

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-center h-32">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2" style={{ borderColor: colors.primary.red }}></div>
            <span className="text-gray-600">Buscando resultados...</span>
          </div>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 
          className="text-lg font-semibold mb-4"
          style={{ color: colors.primary.red }}
        >
          Resultados de la búsqueda
        </h3>
        <EmptyState 
          description="No se encontraron resultados que coincidan con su búsqueda."
        />
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 
        className="text-lg font-semibold mb-4"
        style={{ color: colors.primary.red }}
      >
        Resultados de la búsqueda
      </h3>
      
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr style={{ backgroundColor: 'rgba(154, 38, 43, 0.1)' }}>
              <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
                Nombre del paciente
              </th>
              <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
                Documento
              </th>
              <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
                Fecha y hora
              </th>
              <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
                Prueba
              </th>
              <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
                Resultado
              </th>
              <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {results.map((exam, index) => (
              <tr 
                key={exam.id || index} 
                className="border-b hover:bg-gray-50 transition-colors duration-150"
              >
                <td className="py-3 px-4 text-sm text-gray-700">
                  {exam.patientName}
                </td>
                <td className="py-3 px-4 text-sm text-gray-700 text-center">
                  {exam.patientDocument}
                </td>
                <td className="py-3 px-4 text-sm text-gray-700 text-center">
                  {formatDate(exam.dateTime)}
                </td>
                <td className="py-3 px-4 text-sm text-gray-700 text-center">
                  {exam.testType}
                </td>
                <td className="py-3 px-4 text-sm text-center">
                  <ResultWithPattern 
                    pattern={exam.pattern}
                    result={exam.result}
                    confidence={exam.confidence}
                  />
                </td>
                <td className="py-3 px-4 text-sm text-center">
                  <ReportActions 
                    exam={exam}
                    onViewReport={onViewReport}
                    onDownloadReport={onDownloadReport}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={onPageChange}
      />
    </div>
  );
};

export default ExamResultsTable;