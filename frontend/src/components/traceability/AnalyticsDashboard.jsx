import React, { useState } from 'react';
import CorrectionRateChart from './CorrectionRateChart';
import AnalyticsDateFilters from './AnalyticsDateFilters';
import LoadingSpinner from '../ui/LoadingSpinner';
import { colors } from '../../config/colors';
import resultsService from '../../services/api/resultsService';
import useNotificaciones from '../../hooks/useNotificaciones';

/**
 * Dashboard de análisis completo para resultados
 * Obtiene estadísticas reales de la base de datos
 * Incluye tarjetas de estadísticas y múltiples gráficos
 */
const AnalyticsDashboard = () => {
  // Hook de notificaciones
  const { mostrarError } = useNotificaciones();

  // Estado para filtros de fecha
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Estado para estadísticas
  const [statistics, setStatistics] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Función para cargar estadísticas manualmente
  const handleGenerateStatistics = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await resultsService.obtenerEstadisticas({
        dateFrom: dateFrom || null,
        dateTo: dateTo || null,
      });
      setStatistics(data);
    } catch (err) {
      // Si es 400, mostrar mensaje específico
      if (err.response?.status === 400) {
        mostrarError('La fecha de inicio no puede ser superior a la de fin.');
      } else {
        mostrarError('Error al cargar las estadísticas. Por favor, intenta de nuevo.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-lg border" style={{ borderColor: '#E5E7EB' }}>
      {/* Filtros de fecha con botón integrado */}
      <AnalyticsDateFilters
        dateFrom={dateFrom}
        dateTo={dateTo}
        onDateFromChange={setDateFrom}
        onDateToChange={setDateTo}
        onGenerate={handleGenerateStatistics}
        isLoading={isLoading}
      />

      {/* Estado de carga */}
      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner size="lg" type="circle" color="red" />
        </div>
      )}

      {/* Estado de error */}
      {error && !isLoading && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Estado inicial - sin estadísticas generadas */}
      {!isLoading && !error && !statistics && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4">
            <svg
              className="w-16 h-16 mx-auto text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            Selecciona un rango de fechas
          </h3>
          <p className="text-sm text-gray-500 max-w-md">
            Selecciona las fechas de inicio y fin (opcional) y presiona "Generar Estadísticas" para visualizar las métricas de resultados médicos.
          </p>
        </div>
      )}

      {/* Gráfico de tasa de corrección con datos reales */}
      {!isLoading && !error && statistics && (
        <CorrectionRateChart statistics={statistics} />
      )}
    </div>
  );
};

export default AnalyticsDashboard;
