import React, { useMemo, useState } from 'react';
import CorrectionRateChart from './CorrectionRateChart';
import AnalyticsDateFilters from './AnalyticsDateFilters';

/**
 * Filtra datos por rango de fechas
 * @param {Array} data - Array de registros de trazabilidad
 * @param {string} dateFrom - Fecha inicio (YYYY-MM-DD)
 * @param {string} dateTo - Fecha fin (YYYY-MM-DD)
 * @returns {Array} Datos filtrados
 */
const filterDataByDateRange = (data, dateFrom, dateTo) => {
  if (!dateFrom && !dateTo) return data;

  return data.filter(record => {
    const recordDate = new Date(record.dateTime);
    
    if (dateFrom && dateTo) {
      const fromDate = new Date(dateFrom);
      const toDate = new Date(dateTo);
      toDate.setHours(23, 59, 59, 999);
      return recordDate >= fromDate && recordDate <= toDate;
    } else if (dateFrom) {
      const fromDate = new Date(dateFrom);
      return recordDate >= fromDate;
    } else if (dateTo) {
      const toDate = new Date(dateTo);
      toDate.setHours(23, 59, 59, 999);
      return recordDate <= toDate;
    }
    
    return true;
  });
};

/**
 * Dashboard de análisis completo para trazabilidad
 * Incluye tarjetas de estadísticas y múltiples gráficos
 * @param {Array} data - Array de registros de trazabilidad
 */
const AnalyticsDashboard = ({ data = [] }) => {
  // Estado para filtros de fecha
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Filtrar datos por rango de fechas
  const filteredData = useMemo(() => {
    return filterDataByDateRange(data, dateFrom, dateTo);
  }, [data, dateFrom, dateTo]);

  // Verificar si hay filtros activos
  const hasActiveFilters = dateFrom !== '' || dateTo !== '';

  // Limpiar filtros
  const handleClearFilters = () => {
    setDateFrom('');
    setDateTo('');
  };

  return (
    <div className="bg-white p-8 rounded-lg border" style={{ borderColor: '#E5E7EB' }}>
      {/* Título del Dashboard */}
      <div className="mb-6">
        <h2 
          className="text-xl font-bold" style={{ color: '#9A262B' }}
        >
          Dashboard de Análisis
        </h2>
        <p className="text-gray-500 mt-1 text-sm">
          Visualización de métricas y estadísticas del sistema
        </p>
      </div>

      {/* Filtros de fecha */}
      <AnalyticsDateFilters
        dateFrom={dateFrom}
        dateTo={dateTo}
        onDateFromChange={setDateFrom}
        onDateToChange={setDateTo}
        onClear={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Gráfico de tasa de corrección */}
      <CorrectionRateChart data={filteredData} />
    </div>
  );
};

export default AnalyticsDashboard;
