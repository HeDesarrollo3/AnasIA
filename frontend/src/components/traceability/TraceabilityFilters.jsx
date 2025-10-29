import React from 'react';
import { colors } from '../../config/colors';
import Button from '../ui/Button';
import SearchInput from '../ui/SearchInput';
import SearchSelect from '../ui/SearchSelect';

/**
 * Componente para filtros de búsqueda de trazabilidad
 * Usa componentes reutilizables para mantener consistencia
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
          <SearchInput
            id="username-search"
            name="userName"
            label="Usuario"
            placeholder="Nombre o ID de usuario"
            value={filters.userName}
            onChange={(e) => handleInputChange('userName', e.target.value)}
          />

          {/* Paciente */}
          <SearchInput
            id="patient-traceability"
            name="patientName"
            label="Paciente"
            placeholder="Nombre o documento del paciente"
            value={filters.patientName}
            onChange={(e) => handleInputChange('patientName', e.target.value)}
          />

          {/* Tipo de prueba */}
          <SearchSelect
            id="test-type-select"
            name="testType"
            label="Tipo de prueba"
            value={filters.testType}
            onChange={(e) => handleInputChange('testType', e.target.value)}
            options={[
              { value: 'all', label: 'Todos los tipos' },
              { value: "ANA's", label: "ANA's" }
            ]}
          />

          {/* Fecha desde */}
          <SearchInput
            id="date-from"
            name="dateFrom"
            type="date"
            label="Fecha desde"
            value={filters.dateFrom}
            onChange={(e) => handleInputChange('dateFrom', e.target.value)}
          />

          {/* Fecha hasta */}
          <SearchInput
            id="date-to"
            name="dateTo"
            type="date"
            label="Fecha hasta"
            value={filters.dateTo}
            onChange={(e) => handleInputChange('dateTo', e.target.value)}
          />

          {/* Estado de validación */}
          <SearchSelect
            id="validation-status"
            name="validationStatus"
            label="Estado de validación"
            value={filters.validationStatus}
            onChange={(e) => handleInputChange('validationStatus', e.target.value)}
            options={[
              { value: 'all', label: 'Todos' },
              { value: 'validated', label: 'Validados' },
              { value: 'pending', label: 'Pendientes' }
            ]}
          />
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
