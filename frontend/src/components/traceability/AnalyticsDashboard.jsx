import React, { useMemo } from 'react';
import { colors } from '../../config/colors';
import StatCard from './StatCard';
import PatternStatisticsChart from './PatternStatisticsChart';
import AccuracyPieChart from './AccuracyPieChart';
import PipelineFlowChart from './PipelineFlowChart';

/**
 * Calcula las estadísticas generales del dashboard
 * @param {Array} data - Array de registros de trazabilidad
 * @returns {Object} Estadísticas calculadas
 */
const calculateDashboardStats = (data) => {
  let totalPatterns = 0;
  let pending = 0;
  let processed = 0;
  let inReview = 0;
  let verified = 0;

  data.forEach(record => {
    // Contar patrones detectados (no negativos ni pendientes)
    if (record.pattern && record.pattern !== 'Negativo' && record.pattern !== 'Pendiente') {
      totalPatterns++;
    }

    // Clasificar por estado del pipeline
    if (record.validatedBy) {
      verified++;
    } else if (record.pattern && record.pattern !== 'Pendiente') {
      inReview++;
    } else if (record.testDate) {
      processed++;
    } else {
      pending++;
    }
  });

  return {
    totalPatterns,
    pending,
    processed,
    inReview,
    verified
  };
};

/**
 * Dashboard de análisis completo para trazabilidad
 * Incluye tarjetas de estadísticas y múltiples gráficos
 * @param {Array} data - Array de registros de trazabilidad
 */
const AnalyticsDashboard = ({ data = [] }) => {
  
  // Calcular estadísticas usando useMemo para optimizar
  const stats = useMemo(() => {
    return calculateDashboardStats(data);
  }, [data]);

  // Iconos SVG para las tarjetas
  const icons = {
    patterns: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" 
        />
      </svg>
    ),
    pending: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" 
        />
      </svg>
    ),
    processed: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" 
        />
      </svg>
    ),
    review: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" 
        />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" 
        />
      </svg>
    ),
    verified: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" 
        />
      </svg>
    )
  };

  return (
    <div className="bg-white p-8 rounded-lg border" style={{ borderColor: '#E5E7EB' }}>
      {/* Título del Dashboard */}
      <div className="mb-6">
        <h2 
          className="text-xl font-bold text-gray-800"
        >
          Dashboard de Análisis
        </h2>
        <p className="text-gray-500 mt-1 text-sm">
          Visualización de métricas y estadísticas del sistema
        </p>
      </div>

      <div className="space-y-6">
        {/* Tarjetas de estadísticas superiores */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard
            title="Patrones Detectados"
            value={stats.totalPatterns}
            icon={icons.patterns}
            color={colors.primary.red}
          />
          <StatCard
            title="Pendientes"
            value={stats.pending}
            icon={icons.pending}
            color="#FFC107"
          />
          <StatCard
            title="Procesados"
            value={stats.processed}
            icon={icons.processed}
            color="#3498DB"
          />
          <StatCard
            title="En Revisión"
            value={stats.inReview}
            icon={icons.review}
            color="#9B59B6"
          />
          <StatCard
            title="Verificados"
            value={stats.verified}
            icon={icons.verified}
            color="#27AE60"
          />
        </div>

        {/* Gráfico principal - Distribución de patrones */}
        <div className="bg-white p-6 rounded-lg border" style={{ borderColor: '#E5E7EB' }}>
          <PatternStatisticsChart data={data} />
        </div>

        {/* Gráficos inferiores */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfico de precisión del modelo */}
          <AccuracyPieChart data={data} />
          
          {/* Gráfico de flujo del pipeline */}
          <PipelineFlowChart data={data} />
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
