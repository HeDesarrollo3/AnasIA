import React from 'react';
import { colors } from '../../config/colors';
import useTraceability from '../../hooks/useTraceability';
import AnalyticsDashboard from '../../components/traceability/AnalyticsDashboard';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

/**
 * Página de Dashboard de Análisis
 * Muestra estadísticas y análisis del sistema (solo para administradores)
 */
const DashboardAnalytics = () => {
  const {
    allData,
    isLoading
  } = useTraceability();

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1
          className="text-2xl font-bold"
          style={{ color: colors.primary.red }}
        >
          Dashboard de Análisis
        </h1>
        <p className="text-gray-600 mt-2">
          Estadísticas y análisis de las actividades del sistema
        </p>
      </div>

      {/* Contenido */}
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner size="lg" type="circle" color="red" />
        </div>
      ) : (
        <AnalyticsDashboard data={allData} />
      )}
    </div>
  );
};

export default DashboardAnalytics;
