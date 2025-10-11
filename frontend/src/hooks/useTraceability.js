import { useState, useEffect, useMemo } from 'react';
import { traceabilityTestData, filterTraceabilityData } from '../services/data/traceabilityTestData';

/**
 * Hook personalizado para manejar la lógica de trazabilidad
 * Gestiona filtros, paginación y datos de trazabilidad
 */
const useTraceability = () => {
  // Estado para filtros
  const [filters, setFilters] = useState({
    userName: '',
    patientName: '',
    testType: 'all',
    dateFrom: '',
    dateTo: '',
    validationStatus: 'all' // all, validated, pending
  });

  // Estado para paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Estado para registro seleccionado (modal de detalles)
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Resetear página cuando cambian los filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  // Datos filtrados usando useMemo para optimizar
  const filteredData = useMemo(() => {
    return filterTraceabilityData(filters);
  }, [filters]);

  // Datos paginados
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage, itemsPerPage]);

  // Total de páginas
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  // Total de registros
  const totalRecords = filteredData.length;

  /**
   * Actualiza un filtro específico
   */
  const updateFilter = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  /**
   * Limpia todos los filtros
   */
  const clearFilters = () => {
    setFilters({
      userName: '',
      patientName: '',
      testType: 'all',
      dateFrom: '',
      dateTo: '',
      validationStatus: 'all'
    });
  };

  /**
   * Cambia de página
   */
  const changePage = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  /**
   * Selecciona un registro para ver detalles
   */
  const selectRecord = (record) => {
    setSelectedRecord(record);
  };

  /**
   * Cierra el modal de detalles
   */
  const closeRecordDetails = () => {
    setSelectedRecord(null);
  };

  /**
   * Verifica si hay filtros activos
   */
  const hasActiveFilters = () => {
    return (
      filters.userName !== '' ||
      filters.patientName !== '' ||
      filters.testType !== 'all' ||
      filters.dateFrom !== '' ||
      filters.dateTo !== '' ||
      filters.validationStatus !== 'all'
    );
  };

  return {
    // Datos
    data: paginatedData,
    allData: filteredData,
    totalRecords,
    
    // Filtros
    filters,
    updateFilter,
    clearFilters,
    hasActiveFilters: hasActiveFilters(),
    
    // Paginación
    currentPage,
    totalPages,
    itemsPerPage,
    changePage,
    
    // Registro seleccionado
    selectedRecord,
    selectRecord,
    closeRecordDetails
  };
};

export default useTraceability;
