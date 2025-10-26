import React, { useMemo } from 'react';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { colors } from '../../config/colors';

// Registrar componentes de Chart.js
ChartJS.register(ArcElement, Tooltip, Legend);

/**
 * Gráfico de pastel para mostrar la precisión del modelo
 * Compara exámenes correctamente clasificados vs corregidos por especialistas
 * @param {Array} data - Array de registros de trazabilidad
 */
const AccuracyPieChart = ({ data = [] }) => {
  
  // Calcular estadísticas (datos temporales de ejemplo)
  const statistics = useMemo(() => {
    // TODO: Reemplazar con lógica real cuando esté disponible en el backend
    const total = data.length || 100;
    const correctlyClassified = Math.round(total * 0.85); // 85% de precisión
    const correctedBySpecialist = total - correctlyClassified;
    
    return {
      correctlyClassified,
      correctedBySpecialist,
      total
    };
  }, [data]);

  // Configuración de datos del gráfico
  const chartData = {
    labels: ['Clasificados Correctamente', 'Corregidos por Especialista'],
    datasets: [
      {
        data: [statistics.correctlyClassified, statistics.correctedBySpecialist],
        backgroundColor: [
          'rgba(39, 174, 96, 0.8)',  // Verde para correctos
          'rgba(231, 76, 60, 0.8)',   // Rojo para corregidos
        ],
        borderColor: [
          'rgba(39, 174, 96, 1)',
          'rgba(231, 76, 60, 1)',
        ],
        borderWidth: 2,
        hoverOffset: 10,
        hoverBorderWidth: 3,
      }
    ]
  };

  // Configuración de opciones del gráfico
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 15,
          font: {
            size: 12,
            family: "'Inter', 'Segoe UI', sans-serif"
          },
          color: colors.text.primary,
          usePointStyle: true,
          pointStyle: 'circle'
        }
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
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg border h-full" style={{ borderColor: '#E5E7EB' }}>
      <h3 
        className="text-base font-semibold mb-4 text-gray-800"
      >
        Precisión del Modelo
      </h3>
      <div className="h-64">
        <Pie data={chartData} options={chartOptions} />
      </div>
      <div className="mt-4 p-3 bg-gray-50 rounded-lg border" style={{ borderColor: '#E5E7EB' }}>
        <p className="text-sm text-gray-600 text-center">
          <span className="font-semibold" style={{ color: colors.primary.red }}>
            {((statistics.correctlyClassified / statistics.total) * 100).toFixed(1)}%
          </span>
          {' '}de precisión general del modelo
        </p>
      </div>
    </div>
  );
};

export default AccuracyPieChart;
