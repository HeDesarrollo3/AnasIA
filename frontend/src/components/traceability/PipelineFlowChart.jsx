import React, { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { colors } from '../../config/colors';

// Registrar componentes de Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

/**
 * Estados del pipeline de procesamiento
 */
const PIPELINE_STATES = {
  PENDIENTE: 'Pendiente',
  PROCESADO: 'Procesado',
  EN_REVISION: 'En Revisión',
  VERIFICADO: 'Verificado'
};

/**
 * Configuración de colores para cada estado
 */
const STATE_COLORS = {
  [PIPELINE_STATES.PENDIENTE]: {
    background: 'rgba(255, 193, 7, 0.8)',
    border: 'rgba(255, 193, 7, 1)',
    hover: 'rgba(255, 193, 7, 0.9)'
  },
  [PIPELINE_STATES.PROCESADO]: {
    background: 'rgba(52, 152, 219, 0.8)',
    border: 'rgba(52, 152, 219, 1)',
    hover: 'rgba(52, 152, 219, 0.9)'
  },
  [PIPELINE_STATES.EN_REVISION]: {
    background: 'rgba(155, 89, 182, 0.8)',
    border: 'rgba(155, 89, 182, 1)',
    hover: 'rgba(155, 89, 182, 0.9)'
  },
  [PIPELINE_STATES.VERIFICADO]: {
    background: 'rgba(39, 174, 96, 0.8)',
    border: 'rgba(39, 174, 96, 1)',
    hover: 'rgba(39, 174, 96, 0.9)'
  }
};

/**
 * Calcula las estadísticas del pipeline
 * @param {Array} data - Array de registros de trazabilidad
 * @returns {Object} Objeto con el conteo de cada estado
 */
const calculatePipelineStatistics = (data) => {
  const stats = {
    [PIPELINE_STATES.PENDIENTE]: 0,
    [PIPELINE_STATES.PROCESADO]: 0,
    [PIPELINE_STATES.EN_REVISION]: 0,
    [PIPELINE_STATES.VERIFICADO]: 0
  };

  data.forEach(record => {
    // Mapear el estado del registro al estado del pipeline
    if (record.validatedBy) {
      stats[PIPELINE_STATES.VERIFICADO]++;
    } else if (record.pattern && record.pattern !== 'Pendiente') {
      // Si tiene patrón pero no está validado, está en revisión
      stats[PIPELINE_STATES.EN_REVISION]++;
    } else if (record.testDate) {
      stats[PIPELINE_STATES.PROCESADO]++;
    } else {
      stats[PIPELINE_STATES.PENDIENTE]++;
    }
  });

  return stats;
};

/**
 * Gráfico de barras horizontales del flujo del pipeline
 * @param {Array} data - Array de registros de trazabilidad
 */
const PipelineFlowChart = ({ data = [] }) => {
  
  // Calcular estadísticas del pipeline
  const statistics = useMemo(() => {
    return calculatePipelineStatistics(data);
  }, [data]);

  // Configuración de datos del gráfico
  const chartData = {
    labels: Object.values(PIPELINE_STATES),
    datasets: [
      {
        label: 'Cantidad de Exámenes',
        data: Object.values(statistics),
        backgroundColor: Object.keys(PIPELINE_STATES).map(key => 
          STATE_COLORS[PIPELINE_STATES[key]].background
        ),
        borderColor: Object.keys(PIPELINE_STATES).map(key => 
          STATE_COLORS[PIPELINE_STATES[key]].border
        ),
        borderWidth: 2,
        borderRadius: 6,
        hoverBackgroundColor: Object.keys(PIPELINE_STATES).map(key => 
          STATE_COLORS[PIPELINE_STATES[key]].hover
        ),
      }
    ]
  };

  // Configuración de opciones del gráfico
  const chartOptions = {
    indexAxis: 'y', // Hace las barras horizontales
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: colors.text.dark,
        bodyColor: colors.text.primary,
        borderColor: colors.border.light,
        borderWidth: 1,
        padding: 12,
        displayColors: true,
        callbacks: {
          label: function(context) {
            const value = context.parsed.x || 0;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `Exámenes: ${value} (${percentage}%)`;
          }
        }
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
          color: colors.text.primary,
          font: {
            size: 12
          }
        },
        grid: {
          color: colors.border.light,
          drawBorder: false
        }
      },
      y: {
        ticks: {
          color: colors.text.dark,
          font: {
            size: 13,
            weight: '500'
          }
        },
        grid: {
          display: false
        }
      }
    }
  };

  const total = Object.values(statistics).reduce((a, b) => a + b, 0);

  return (
    <div className="bg-white p-6 rounded-lg border h-full" style={{ borderColor: '#E5E7EB' }}>
      <h3 
        className="text-base font-semibold mb-4 text-gray-800"
      >
        Flujo del Pipeline
      </h3>
      <div className="h-64">
        <Bar data={chartData} options={chartOptions} />
      </div>
      <div className="mt-4 p-3 bg-gray-50 rounded-lg border" style={{ borderColor: '#E5E7EB' }}>
        <p className="text-sm text-gray-600 text-center">
          Total de exámenes en el sistema: 
          <span className="font-semibold ml-1" style={{ color: colors.primary.red }}>
            {total}
          </span>
        </p>
      </div>
    </div>
  );
};

export default PipelineFlowChart;
