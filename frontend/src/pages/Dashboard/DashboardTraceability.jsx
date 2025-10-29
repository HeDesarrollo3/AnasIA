import React, { useState } from 'react';
import { colors } from '../../config/colors';
import useTraceability from '../../hooks/useTraceability';
import useNotificaciones from '../../hooks/useNotificaciones';
import TraceabilityTable from '../../components/traceability/TraceabilityTable';
import RecordDetailModal from '../../components/traceability/RecordDetailModal';
import AnalyticsDashboard from '../../components/traceability/AnalyticsDashboard';
import Button from '../../components/ui/Button';
import Pagination from '../../components/ui/Pagination';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import SearchInput from '../../components/ui/SearchInput';
import { exportToExcel } from '../../services/utils/traceabilityUtils';

/**
 * Página principal de Trazabilidad del Sistema
 * Muestra el historial completo de pruebas realizadas
 */
const DashboardTraceability = () => {
  const { mostrarExito, mostrarInfo } = useNotificaciones();
  
  // Estados para filtros locales
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  
  const {
    data,
    allData,
    totalRecords,
    isLoading,
    isLoadingDetail,
    currentPage,
    totalPages,
    itemsPerPage,
    changePage,
    selectedRecord,
    selectRecord,
    closeRecordDetails,
    refresh
  } = useTraceability();

  // Filtrar datos localmente
  const filteredData = data.filter(record => {
    // Filtro por término de búsqueda (nombre de usuario)
    if (searchTerm && !record.userName?.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    
    // Filtro por rango de fechas
    if (dateFrom || dateTo) {
      const recordDate = new Date(record.dateTime);
      
      if (dateFrom) {
        const fromDate = new Date(dateFrom);
        if (recordDate < fromDate) return false;
      }
      
      if (dateTo) {
        const toDate = new Date(dateTo);
        toDate.setHours(23, 59, 59, 999);
        if (recordDate > toDate) return false;
      }
    }
    
    return true;
  });

  const handleClearFilters = () => {
    setSearchTerm('');
    setDateFrom('');
    setDateTo('');
    mostrarInfo('Filtros limpiados');
  };

  const hasActiveFilters = searchTerm !== '' || dateFrom !== '' || dateTo !== '';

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
          Registro de todas las actividades realizadas en el sistema
        </p>
      </div>

      {/* Filtros de búsqueda */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <div className="mb-4">
          <h2 
            className="text-xl font-semibold mb-2"
            style={{ color: colors.primary.red }}
          >
            Filtros de búsqueda
          </h2>
          <p className="text-gray-600 text-sm">
            Filtre los registros de trazabilidad
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Búsqueda por usuario */}
          <SearchInput
            id="user-search"
            name="searchTerm"
            label="Buscar por usuario"
            placeholder="Nombre del usuario"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          {/* Fecha desde */}
          <SearchInput
            id="date-from"
            name="dateFrom"
            type="date"
            label="Fecha desde"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />

          {/* Fecha hasta */}
          <SearchInput
            id="date-to"
            name="dateTo"
            type="date"
            label="Fecha hasta"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </div>

        {/* Botón de limpiar filtros */}
        {hasActiveFilters && (
          <div className="mt-4 flex justify-end">
            <Button
              variant="secondary"
              size="small"
              onClick={handleClearFilters}
            >
              Limpiar filtros
            </Button>
          </div>
        )}
      </div>

      {/* Contenedor de tabla con exportación */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        {/* Botón de exportación y contador */}
        <div className="flex justify-between items-center mb-4">
          <div className="text-sm text-gray-600">
            {totalRecords > 0 && (
              <span className="font-medium">
                {totalRecords} registro{totalRecords !== 1 ? 's' : ''} encontrado{totalRecords !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              size="medium"
              onClick={refresh}
              disabled={isLoading}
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
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
                />
              </svg>
              Actualizar
            </Button>
            <Button
              variant="secondary"
              size="medium"
              onClick={handleExport}
              disabled={allData.length === 0 || isLoading}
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
        </div>

        {/* Loader */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <LoadingSpinner size="lg" type="circle" color="red" />
          </div>
        ) : (
          <>
            {/* Tabla */}
            <TraceabilityTable
              data={filteredData}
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
          </>
        )}
      </div>

      {/* Dashboard de Análisis */}
      <div className="mt-6">
        <AnalyticsDashboard data={allData} />
      </div>

      {/* Modal de detalles */}
      {selectedRecord && (
        <RecordDetailModal
          record={selectedRecord}
          onClose={closeRecordDetails}
          isLoading={isLoadingDetail}
        />
      )}
    </div>
  );
};

export default DashboardTraceability;
