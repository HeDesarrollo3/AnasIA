import React from 'react';
import { colors } from '../../config/colors';
import Button from '../ui/Button';
import { Calendar, X } from 'lucide-react';

/**
 * Filtros de fecha para el Dashboard de Análisis
 * Permite filtrar las métricas y gráficos por rango de fechas
 */
const AnalyticsDateFilters = ({ dateFrom, dateTo, onDateFromChange, onDateToChange, onClear, hasActiveFilters }) => {
  return (
    <div className="bg-gray-50 p-4 rounded-lg border mb-6" style={{ borderColor: '#E5E7EB' }}>
      <div className="flex flex-wrap items-end gap-4">
        {/* Fecha desde */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="inline w-4 h-4 mr-1" />
            Fecha desde
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => onDateFromChange(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-opacity-50"
            style={{ 
              borderColor: '#E5E7EB',
              focusRing: colors.primary.red 
            }}
          />
        </div>

        {/* Fecha hasta */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="inline w-4 h-4 mr-1" />
            Fecha hasta
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => onDateToChange(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-opacity-50"
            style={{ 
              borderColor: '#E5E7EB',
              focusRing: colors.primary.red 
            }}
          />
        </div>

        {/* Botón limpiar filtros */}
        {hasActiveFilters && (
          <div>
            <Button
              variant="outline"
              onClick={onClear}
              className="flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Limpiar Filtros
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsDateFilters;
