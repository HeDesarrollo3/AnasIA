import React from 'react';
import { colors } from '../../config/colors';
import useTraceability from '../../hooks/useTraceability';
import useNotificaciones from '../../hooks/useNotificaciones';
import TraceabilityFilters from '../../components/traceability/TraceabilityFilters';
import TraceabilityTable from '../../components/traceability/TraceabilityTable';
import RecordDetailModal from '../../components/traceability/RecordDetailModal';
import PatternStatisticsChart from '../../components/traceability/PatternStatisticsChart';
import Button from '../../components/ui/Button';
import Pagination from '../../components/ui/Pagination';
import { exportToExcel } from '../../services/utils/traceabilityUtils';

/**
 * Página principal de Trazabilidad del Sistema
 * Muestra el historial completo de pruebas realizadas
 */
const DashboardTraceability = () => {
  const { mostrarExito, mostrarInfo } = useNotificaciones();
  
  const {
    data,
    allData,
    totalRecords,
    filters,
    updateFilter,
    clearFilters,
    hasActiveFilters,
    currentPage,
    totalPages,
    itemsPerPage,
    changePage,
    selectedRecord,
    selectRecord,
    closeRecordDetails
  } = useTraceability();

  const handleSearch = () => {
    mostrarInfo('Búsqueda aplicada');
  };

  const handleClearFilters = () => {
    clearFilters();
    mostrarInfo('Filtros limpiados');
  };

  const handleExport = () => {
    if (allData.length === 0) {
      mostrarInfo('No hay datos para exportar');
      return;
    }

    const filename = `trazabilidad_${new Date().toISOString().split('T')[0]}.xls`;
    exportToExcel(allData, filename);
    mostrarExito(`${allData.length} registros exportados exitosamente`);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 
          className="text-2xl font-bold"
          style={{ color: colors.primary.red }}
        >
          Trazabilidad del Sistema
        </h1>
        <p className="text-gray-600 mt-2">
          Registro de todas las pruebas realizadas por los usuarios
        </p>
      </div>

      {/* Filtros */}
      <TraceabilityFilters
        filters={filters}
        onFilterChange={updateFilter}
        onSearch={handleSearch}
        onClear={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Contenedor de tabla con exportación */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        {/* Botón de exportación */}
        <div className="flex justify-between items-center mb-4">
          <div className="text-sm text-gray-600">
            {totalRecords > 0 && (
              <span className="font-medium">
                {totalRecords} registro{totalRecords !== 1 ? 's' : ''} encontrado{totalRecords !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          <Button
            variant="secondary"
            size="medium"
            onClick={handleExport}
            disabled={allData.length === 0}
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-5 w-5 mr-2" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth="2" 
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" 
              />
            </svg>
            Exportar a Excel
          </Button>
        </div>

        {/* Tabla */}
        <TraceabilityTable
          data={data}
          onViewDetails={selectRecord}
        />

        {/* Paginación */}
        {totalRecords > 0 && (
          <div className="mt-6">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalRecords}
              itemsPerPage={itemsPerPage}
              onPageChange={changePage}
            />
          </div>
        )}
      </div>

      {/* Gráfico de estadísticas de patrones */}
      <div className="mt-6">
        <PatternStatisticsChart data={allData} />
      </div>

      {/* Modal de detalles */}
      {selectedRecord && (
        <RecordDetailModal
          record={selectedRecord}
          onClose={closeRecordDetails}
        />
      )}
    </div>
  );
};

export default DashboardTraceability;
