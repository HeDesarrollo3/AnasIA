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

// Registrar los componentes necesarios de Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

/**
 * Constantes para los patrones de ANA's
 */
const ANA_PATTERNS = {
  NUCLEAR: 'Nuclear',
  CITOPLASMATICO: 'Citoplasmático',
  MITOTICO: 'Mitótico',
  NEGATIVO: 'Negativo'
};

/**
 * Configuración de colores para cada patrón
 * Utiliza la paleta de colores de INMUNO-AI
 */
const PATTERN_COLORS = {
  [ANA_PATTERNS.NUCLEAR]: {
    background: '#85C1E9',
    border: '#3498DB',
    hover: '#5DADE2'
  },
  [ANA_PATTERNS.CITOPLASMATICO]: {
    background: '#7DCEA0',
    border: '#27AE60',
    hover: '#52BE80'
  },
  [ANA_PATTERNS.MITOTICO]: {
    background: '#F1948A',
    border: '#E74C3C',
    hover: '#EC7063'
  },
  [ANA_PATTERNS.NEGATIVO]: {
    background: '#F8C471',
    border: '#F39C12',
    hover: '#F5B041'
  }
};

/**
 * Calcula las estadísticas de patrones a partir de los datos
 * @param {Array} data - Array de registros de trazabilidad
 * @returns {Object} Objeto con el conteo de cada patrón
 */
const calculatePatternStatistics = (data) => {
  const stats = {
    [ANA_PATTERNS.NUCLEAR]: 0,
    [ANA_PATTERNS.CITOPLASMATICO]: 0,
    [ANA_PATTERNS.MITOTICO]: 0,
    [ANA_PATTERNS.NEGATIVO]: 0
  };

  data.forEach(record => {
    const pattern = record.pattern;
    if (stats.hasOwnProperty(pattern)) {
      stats[pattern]++;
    }
  });

  return stats;
};

/**
 * Genera la configuración de datos para el gráfico
 * @param {Object} statistics - Estadísticas de patrones
 * @returns {Object} Configuración de datos para Chart.js
 */
const generateChartData = (statistics) => {
  const labels = Object.values(ANA_PATTERNS);
  const data = labels.map(pattern => statistics[pattern] || 0);

  return {
    labels,
    datasets: [
      {
        label: 'Cantidad de Registros',
        data,
        backgroundColor: labels.map(pattern => PATTERN_COLORS[pattern].background),
        borderColor: labels.map(pattern => PATTERN_COLORS[pattern].border),
        borderWidth: 2,
        hoverBackgroundColor: labels.map(pattern => PATTERN_COLORS[pattern].hover),
        borderRadius: 8,
        borderSkipped: false,
      }
    ]
  };
};

/**
 * Configuración de opciones del gráfico
 */
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false // Ocultamos la leyenda ya que es obvia por las etiquetas
    },
    title: {
      display: false // El título se maneja fuera del gráfico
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
          const label = context.dataset.label || '';
          const value = context.parsed.y || 0;
          const total = context.dataset.data.reduce((a, b) => a + b, 0);
          const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
          return `${label}: ${value} (${percentage}%)`;
        }
      }
    }
  },
  scales: {
    y: {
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
    x: {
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
  },
  animation: {
    duration: 750,
    easing: 'easeInOutQuart'
  }
};

/**
 * Componente de gráfico de estadísticas de patrones
 * Muestra un gráfico de barras con la distribución de los 4 patrones principales de ANA's
 * 
 * @param {Object} props - Propiedades del componente
 * @param {Array} props.data - Array de registros de trazabilidad
 * @param {string} props.title - Título opcional del gráfico
 * @param {string} props.className - Clases CSS adicionales
 */
const PatternStatisticsChart = ({ 
  data = [], 
  title = 'Distribución de Patrones ANA\'s',
  className = ''
}) => {
  // Calcular estadísticas de manera eficiente con useMemo
  const statistics = useMemo(() => calculatePatternStatistics(data), [data]);
  
  // Generar datos del gráfico
  const chartData = useMemo(() => generateChartData(statistics), [statistics]);
  
  // Calcular total de registros
  const totalRecords = useMemo(() => 
    Object.values(statistics).reduce((sum, count) => sum + count, 0), 
    [statistics]
  );

  return (
    <div className={`bg-white p-6 rounded-lg shadow-md ${className}`}>
      {/* Header del gráfico */}
      <div className="mb-6">
        <h2 
          className="text-xl font-bold mb-2"
          style={{ color: colors.primary.red }}
        >
          {title}
        </h2>
        <p className="text-sm text-gray-600">
          Total de registros analizados: <span className="font-semibold">{totalRecords}</span>
        </p>
        <p className="text-xs text-gray-500 mt-1 italic">
          * Solo se incluyen resultados validados por expertos
        </p>
      </div>

      {/* Contenedor del gráfico */}
      <div className="w-full" style={{ height: '400px' }}>
        {totalRecords > 0 ? (
          <Bar data={chartData} options={chartOptions} />
        ) : (
          <div 
            className="flex items-center justify-center h-full bg-gray-50 rounded-lg border-2 border-dashed"
            style={{ borderColor: colors.border.light }}
          >
            <p className="text-gray-500 text-center">
              No hay datos disponibles para mostrar
            </p>
          </div>
        )}
      </div>

      {/* Leyenda personalizada con estadísticas detalladas */}
      {totalRecords > 0 && (
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(ANA_PATTERNS).map(([key, pattern]) => {
            const count = statistics[pattern];
            const percentage = totalRecords > 0 
              ? ((count / totalRecords) * 100).toFixed(1) 
              : 0;
            
            return (
              <div 
                key={key}
                className="flex items-center space-x-3 p-3 rounded-lg border"
                style={{ 
                  borderColor: colors.border.light,
                  backgroundColor: colors.background.lightGray 
                }}
              >
                <div 
                  className="w-4 h-4 rounded"
                  style={{ 
                    backgroundColor: PATTERN_COLORS[pattern].background 
                  }}
                />
                <div className="flex-1">
                  <p className="text-xs font-medium text-gray-700">
                    {pattern}
                  </p>
                  <p className="text-lg font-bold" style={{ color: colors.text.dark }}>
                    {count}
                  </p>
                  <p className="text-xs text-gray-500">
                    {percentage}%
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PatternStatisticsChart;
