import React from 'react';
import { colors } from '../../config/colors';

/**
 * Gráfico de tasa de corrección de resultados
 * Muestra resultados correctos vs corregidos en formato de barras horizontales
 *
 * Usa estadísticas reales de la base de datos:
 * - Total Validados: Resultados con status VERIFIED o CORRECTED
 * - Precisión: % de resultados VERIFIED sin correcciones / Total validados
 * - Tasa Corrección: % de resultados CORRECTED / Total validados
 *
 * @param {Object} statistics - Estadísticas calculadas desde el backend
 */
const CorrectionRateChart = ({ statistics }) => {
  const {
    totalValidated,
    precision,
    correctionRate,
    totalVerifiedWithoutCorrections,
    totalCorrected
  } = statistics;

  return (
    <div className="bg-white p-6 rounded-lg border" style={{ borderColor: '#E5E7EB' }}>
      {/* Título */}
      <h3 className="text-lg font-semibold text-gray-800 mb-6">
        Tasa de Corrección de Resultados
      </h3>

      {/* Estadísticas resumidas */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <p className="text-2xl font-bold" style={{ color: colors.primary.red }}>
            {totalValidated}
          </p>
          <p className="text-xs text-gray-600 mt-1">Total Validados</p>
        </div>
        <div className="text-center p-3 rounded-lg border-2" style={{ backgroundColor: '#E7F3FF', borderColor: '#B8DAFF' }}>
          <p className="text-2xl font-bold" style={{ color: '#004085' }}>
            {precision}%
          </p>
          <p className="text-xs text-gray-600 mt-1">Precisión</p>
        </div>
        <div className="text-center p-3 rounded-lg border-2" style={{ backgroundColor: '#FFF3CD', borderColor: '#FFE69C' }}>
          <p className="text-2xl font-bold" style={{ color: '#856404' }}>
            {correctionRate}%
          </p>
          <p className="text-xs text-gray-600 mt-1">Tasa Corrección</p>
        </div>
      </div>

      {/* Gráfico de barras */}
      <div className="space-y-6">
        {/* Barra de resultados correctos */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded border-2"
                style={{ backgroundColor: '#E7F3FF', borderColor: '#B8DAFF' }}
              />
              <span className="text-sm font-medium text-gray-700">
                Clasificados Correctamente
              </span>
            </div>
            <span className="text-sm font-semibold text-gray-800">
              {totalVerifiedWithoutCorrections} ({precision}%)
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-8 overflow-hidden">
            <div
              className="h-full rounded-full flex items-center justify-end pr-3 transition-all duration-500 border-2"
              style={{
                width: `${precision}%`,
                backgroundColor: '#E7F3FF',
                borderColor: '#B8DAFF',
                minWidth: totalVerifiedWithoutCorrections > 0 ? '40px' : '0'
              }}
            >
              {precision > 10 && (
                <span className="text-xs font-semibold" style={{ color: '#004085' }}>
                  {totalVerifiedWithoutCorrections}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Barra de resultados corregidos */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded border-2"
                style={{ backgroundColor: '#FFF3CD', borderColor: '#FFE69C' }}
              />
              <span className="text-sm font-medium text-gray-700">
                Resultados Corregidos
              </span>
            </div>
            <span className="text-sm font-semibold text-gray-800">
              {totalCorrected} ({correctionRate}%)
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-8 overflow-hidden">
            <div
              className="h-full rounded-full flex items-center justify-end pr-3 transition-all duration-500 border-2"
              style={{
                width: `${correctionRate}%`,
                backgroundColor: '#FFF3CD',
                borderColor: '#FFE69C',
                minWidth: totalCorrected > 0 ? '40px' : '0'
              }}
            >
              {correctionRate > 10 && (
                <span className="text-xs font-semibold" style={{ color: '#856404' }}>
                  {totalCorrected}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Nota informativa */}
      {totalValidated === 0 ? (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800">
            <strong>Nota:</strong> No hay resultados validados en el período seleccionado.
          </p>
        </div>
      ) : (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600">
            <strong>Nota:</strong> Los resultados corregidos son aquellos que requirieron intervención
            manual después de la clasificación automática. Una tasa de corrección baja indica
            alta precisión del modelo de IA.
          </p>
        </div>
      )}
    </div>
  );
};

export default CorrectionRateChart;
