import React from 'react';
import { colors } from '../../config/colors';
import Button from '../ui/Button';

/**
 * Componente para filtros de búsqueda de trazabilidad
 * Reutiliza estilos existentes y mantiene consistencia con el diseño
 */
const TraceabilityFilters = ({ 
  filters, 
  onFilterChange, 
  onSearch, 
  onClear,
  hasActiveFilters 
}) => {
  
  const handleInputChange = (field, value) => {
    onFilterChange(field, value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8">
      <div className="mb-6">
        <h2 
          className="text-xl font-semibold mb-2"
          style={{ color: colors.primary.red }}
        >
          Filtros de búsqueda
        </h2>
        <p className="text-gray-600 text-sm">
          Use los siguientes filtros para consultar el registro de pruebas
        </p>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Usuario */}
          <div>
            <label 
              htmlFor="username-search" 
              className="block text-sm text-gray-600 mb-1"
            >
              Usuario
            </label>
            <input
              type="text"
              id="username-search"
              value={filters.userName}
              onChange={(e) => handleInputChange('userName', e.target.value)}
              className="w-full border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:border-transparent"
              style={{ 
                '--tw-ring-color': colors.primary.red 
              }}
              placeholder="Nombre o ID de usuario"
            />
          </div>

          {/* Paciente */}
          <div>
            <label 
              htmlFor="patient-traceability" 
              className="block text-sm text-gray-600 mb-1"
            >
              Paciente
            </label>
            <input
              type="text"
              id="patient-traceability"
              value={filters.patientName}
              onChange={(e) => handleInputChange('patientName', e.target.value)}
              className="w-full border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:border-transparent"
              style={{ 
                '--tw-ring-color': colors.primary.red 
              }}
              placeholder="Nombre o documento del paciente"
            />
          </div>

          {/* Tipo de prueba */}
          <div>
            <label 
              htmlFor="test-type-select" 
              className="block text-sm text-gray-600 mb-1"
            >
              Tipo de prueba
            </label>
            <select
              id="test-type-select"
              value={filters.testType}
              onChange={(e) => handleInputChange('testType', e.target.value)}
              className="w-full border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:border-transparent"
              style={{ 
                '--tw-ring-color': colors.primary.red 
              }}
            >
              <option value="all">Todos los tipos</option>
              <option value="ANA's">ANA's</option>
            </select>
          </div>

          {/* Fecha desde */}
          <div>
            <label 
              htmlFor="date-from" 
              className="block text-sm text-gray-600 mb-1"
            >
              Fecha desde
            </label>
            <input
              type="date"
              id="date-from"
              value={filters.dateFrom}
              onChange={(e) => handleInputChange('dateFrom', e.target.value)}
              className="w-full border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:border-transparent"
              style={{ 
                '--tw-ring-color': colors.primary.red 
              }}
            />
          </div>

          {/* Fecha hasta */}
          <div>
            <label 
              htmlFor="date-to" 
              className="block text-sm text-gray-600 mb-1"
            >
              Fecha hasta
            </label>
            <input
              type="date"
              id="date-to"
              value={filters.dateTo}
              onChange={(e) => handleInputChange('dateTo', e.target.value)}
              className="w-full border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:border-transparent"
              style={{ 
                '--tw-ring-color': colors.primary.red 
              }}
            />
          </div>

          {/* Estado de validación */}
          <div>
            <label 
              htmlFor="validation-status" 
              className="block text-sm text-gray-600 mb-1"
            >
              Estado de validación
            </label>
            <select
              id="validation-status"
              value={filters.validationStatus}
              onChange={(e) => handleInputChange('validationStatus', e.target.value)}
              className="w-full border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:border-transparent"
              style={{ 
                '--tw-ring-color': colors.primary.red 
              }}
            >
              <option value="all">Todos</option>
              <option value="validated">Validados</option>
              <option value="pending">Pendientes</option>
            </select>
          </div>
        </div>

        {/* Botones de acción */}
        <div className="flex gap-3">
          <Button 
            type="submit"
            variant="primary"
            size="medium"
          >
            Buscar
          </Button>
          
          {hasActiveFilters && (
            <Button 
              type="button"
              variant="secondary"
              size="medium"
              onClick={onClear}
            >
              Limpiar filtros
            </Button>
          )}
        </div>
      </form>
    </div>
  );
};

export default TraceabilityFilters;
