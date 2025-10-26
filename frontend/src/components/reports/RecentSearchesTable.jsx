import React from 'react';
import { colors } from '../../config/colors';
import { formatDate } from '../../services/utils/examUtils';
import ResultWithPattern from '../ui/ResultWithPattern';
import ReportActions from '../common/ReportActions';
import EmptyState from '../ui/EmptyState';

/**
 * Componente para mostrar las búsquedas recientes de pacientes
 * Se muestra al ingresar a la interfaz de reportes
 */
const RecentSearchesTable = ({ recentSearches = [], onViewReport, onDownloadReport }) => {

  if (recentSearches.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h3 
          className="text-lg font-semibold mb-4"
          style={{ color: colors.primary.red }}
        >
          Búsquedas Recientes
        </h3>
        <EmptyState 
          icon={
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-12 w-12 mx-auto mb-4 text-gray-400" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
          description="No hay búsquedas recientes disponibles."
        />
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8">
      <h3 
        className="text-lg font-semibold mb-4"
        style={{ color: colors.primary.red }}
      >
        Búsquedas Recientes
      </h3>
      <p className="text-gray-600 text-sm mb-4">
        Últimos exámenes consultados en el sistema
      </p>
      
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
                Nombre del paciente
              </th>
              <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
                Documento
              </th>
              <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
                Fecha y hora
              </th>
              <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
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
            {recentSearches.map((exam, index) => (
              <tr 
                key={exam.id || index} 
                className="border-b hover:bg-gray-50 transition-colors duration-150"
              >
                <td className="py-3 px-4 text-sm text-gray-700">
                  {exam.patientName}
                </td>
                <td className="py-3 px-4 text-sm text-gray-700">
                  {exam.patientDocument}
                </td>
                <td className="py-3 px-4 text-sm text-gray-700">
                  {formatDate(exam.dateTime)}
                </td>
                <td className="py-3 px-4 text-sm text-gray-700">
                  {exam.testType}
                </td>
                <td className="py-3 px-4 text-sm">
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
      
      {recentSearches.length >= 5 && (
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-500">
            Mostrando las últimas {recentSearches.length} búsquedas realizadas
          </p>
        </div>
      )}
    </div>
  );
};

export default RecentSearchesTable;