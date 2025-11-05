import React from 'react';
import { colors } from '../../config/colors';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import { 
  formatDateTime
} from '../../services/utils/traceabilityUtils';
import { formatRoleBackendToFrontend } from '../../services/utils/constants';

/**
 * Determina el tipo de badge según el tipo de actividad
 */
const getActivityBadgeType = (activityType) => {
  const activityTypeLower = activityType?.toLowerCase() || '';
  
  if (activityTypeLower.includes('crear') || activityTypeLower.includes('create')) {
    return 'success'; // Verde para creaciones
  }
  if (activityTypeLower.includes('actualizar') || activityTypeLower.includes('update') || activityTypeLower.includes('modificar')) {
    return 'info'; // Azul para actualizaciones
  }
  if (activityTypeLower.includes('eliminar') || activityTypeLower.includes('delete') || activityTypeLower.includes('borrar')) {
    return 'danger'; // Rojo para eliminaciones
  }
  
  return 'warning'; // Amarillo por defecto
};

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
              Usuario
            </th>
            <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
              Fecha y Hora
            </th>
            <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
              Tipo de Actividad
            </th>
            <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
              Detalles del Cambio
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
              <td className="py-3 px-4 text-sm">
                <div className="text-gray-700 font-medium">{record.userName}</div>
                <div className="text-xs text-gray-400">{formatRoleBackendToFrontend(record.userRole) || 'Analista'}</div>
              </td>
              <td className="py-3 px-4 text-sm text-gray-600 text-center">
                {formatDateTime(record.dateTime)}
              </td>
              <td className="py-3 px-4 text-sm text-center">
                <div className="flex justify-center">
                  <Badge 
                    type={getActivityBadgeType(record.activityType)}
                    className="px-1 py-1.5 min-w-[100px]"
                  >
                    {record.activityType || 'Sin especificar'}
                  </Badge>
                </div>
              </td>
              <td className="py-3 px-4 text-sm text-center">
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
