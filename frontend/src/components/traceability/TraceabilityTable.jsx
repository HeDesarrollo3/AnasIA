import React from 'react';
import { colors } from '../../config/colors';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import ResultWithPattern from '../ui/ResultWithPattern';
import { 
  formatDateTime, 
  getValidationStatus,
  getValidationBadgeType 
} from '../../services/utils/traceabilityUtils';

/**
 * Componente de tabla para mostrar registros de trazabilidad
 * Reutiliza componentes Badge, Button y EmptyState existentes
 */
const TraceabilityTable = ({ data, onViewDetails }) => {
  
  if (!data || data.length === 0) {
    return (
      <EmptyState
        title="No se encontraron registros"
        description="No hay registros que coincidan con los criterios de búsqueda. Intente ajustar los filtros."
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr 
            className="border-b-2"
            style={{ borderColor: colors.primary.red }}
          >
            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
              Nombre usuario
            </th>
            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
              ID usuario
            </th>
            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
              Fecha y hora
            </th>
            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
              Paciente
            </th>
            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
              Tipo prueba
            </th>
            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
              Resultado
            </th>
            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
              Validación
            </th>
            <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((record, index) => (
            <tr 
              key={record.id}
              className={`border-b ${
                index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
              } hover:bg-gray-100 transition-colors`}
            >
              <td className="py-3 px-4 text-sm text-gray-700">
                {record.userName}
              </td>
              <td className="py-3 px-4 text-sm text-gray-600">
                {record.userId}
              </td>
              <td className="py-3 px-4 text-sm text-gray-600">
                {formatDateTime(record.dateTime)}
              </td>
              <td className="py-3 px-4 text-sm text-gray-700">
                <div>{record.patientName}</div>
                <div className="text-xs text-gray-500">{record.patientDocument}</div>
              </td>
              <td className="py-3 px-4 text-sm">
                <Badge 
                  type={record.testType === "ANA's" ? 'info' : 'warning'}
                >
                  {record.testType}
                </Badge>
              </td>
              <td className="py-3 px-4 text-sm whitespace-nowrap">
                <ResultWithPattern 
                  pattern={record.pattern}
                  result={record.result}
                  confidence={record.confidence}
                />
              </td>
              <td className="py-3 px-4 text-sm">
                <Badge 
                  type={getValidationBadgeType(record.validated)}
                >
                  {getValidationStatus(record.validated)}
                </Badge>
              </td>
              <td className="py-3 px-4 text-sm">
                <Button
                  size="table"
                  variant="primary"
                  onClick={() => onViewDetails(record)}
                >
                  Ver detalles
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TraceabilityTable;
