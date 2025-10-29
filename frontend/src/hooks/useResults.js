import { useState, useEffect, useCallback } from 'react';
import resultsService from '../services/api/resultsService';
import useNotificaciones from './useNotificaciones';

/**
 * Hook personalizado para gestionar resultados médicos
 * 
 * Funcionalidades:
 * - Carga de resultados con paginación
 * - Filtrado por estado (PENDING, VERIFIED)
 * - Búsqueda por nombre de paciente o documento
 * - Manejo de estados de carga y errores con notificaciones
 * - Refresco de datos
 * 
 * @param {Object} config - Configuración inicial
 * @param {number} config.initialPage - Página inicial (default: 1)
 * @param {number} config.initialLimit - Límite de items por página (default: 10)
 * @param {string} config.initialStatus - Estado inicial de filtro (default: null)
 * @param {boolean} config.autoLoad - Cargar datos automáticamente al montar (default: true)
 * @param {boolean} config.showErrorNotifications - Mostrar notificaciones de error (default: false)
 * 
 * @returns {Object} Estado y funciones del hook
 */
const useResults = ({
  initialPage = 1,
  initialLimit = 10,
  initialStatus = null,
  autoLoad = true,
  showErrorNotifications = false
} = {}) => {
  const { mostrarError } = useNotificaciones();
  
  // Estado de los resultados
  const [results, setResults] = useState([]);
  const [pagination, setPagination] = useState({
    page: initialPage,
    limit: initialLimit,
    total: 0,
    totalPages: 0
  });

  // Estado de filtros
  const [filters, setFilters] = useState({
    status: initialStatus,
    searchTerm: ''
  });

  // Estados de UI
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Carga resultados desde el backend
   */
  const fetchResults = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await resultsService.obtenerResultados({
        page: pagination.page,
        limit: pagination.limit,
        status: filters.status
      });

      setResults(response.data || []);
      setPagination(prev => ({
        ...prev,
        total: response.total,
        totalPages: response.totalPages
      }));
    } catch (err) {
      // Si es error 401, el interceptor de axios y sessionManager ya lo manejan
      // No mostrar notificación adicional
      if (err.response?.status === 401) {
        setResults([]);
        setIsLoading(false);
        return; // Salir temprano, no mostrar notificación
      }
      
      const errorMessage = err.response?.data?.message || 'Error al cargar los resultados';
      setError(errorMessage);
      setResults([]);
      
      // Mostrar notificación de error solo si está habilitado y NO es un error 401
      if (showErrorNotifications) {
        mostrarError(errorMessage, {
          titulo: 'Error al cargar exámenes'
        });
      }
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, filters.status, showErrorNotifications, mostrarError]);

  /**
   * Efecto para cargar datos automáticamente
   */
  useEffect(() => {
    if (autoLoad) {
      fetchResults();
    }
  }, [fetchResults, autoLoad]);

  /**
   * Cambia de página
   */
  const changePage = useCallback((newPage) => {
    setPagination(prev => ({
      ...prev,
      page: newPage
    }));
  }, []);

  /**
   * Cambia el límite de items por página
   */
  const changeLimit = useCallback((newLimit) => {
    setPagination(prev => ({
      ...prev,
      limit: newLimit,
      page: 1 // Reset a primera página
    }));
  }, []);

  /**
   * Cambia el filtro de estado
   */
  const changeStatusFilter = useCallback((newStatus) => {
    setFilters(prev => ({
      ...prev,
      status: newStatus || null
    }));
    setPagination(prev => ({
      ...prev,
      page: 1 // Reset a primera página
    }));
  }, []);

  /**
   * Cambia el término de búsqueda
   * Nota: El filtrado se hace en el cliente para mantener la paginación del servidor
   */
  const changeSearchTerm = useCallback((term) => {
    setFilters(prev => ({
      ...prev,
      searchTerm: term
    }));
  }, []);

  /**
   * Filtra resultados localmente por término de búsqueda
   */
  const filteredResults = results.filter(result => {
    if (!filters.searchTerm) return true;
    
    const searchLower = filters.searchTerm.toLowerCase();
    const fullName = result.patient?.fullName?.toLowerCase() || '';
    const documentNumber = result.patient?.documentNumber || '';
    
    return fullName.includes(searchLower) || documentNumber.includes(searchLower);
  });

  /**
   * Recarga los datos
   */
  const refresh = useCallback(() => {
    fetchResults();
  }, [fetchResults]);

  /**
   * Resetea filtros y paginación
   */
  const reset = useCallback(() => {
    setFilters({
      status: initialStatus,
      searchTerm: ''
    });
    setPagination({
      page: initialPage,
      limit: initialLimit,
      total: 0,
      totalPages: 0
    });
  }, [initialPage, initialLimit, initialStatus]);

  return {
    // Datos
    results: filteredResults,
    allResults: results, // Resultados sin filtrar
    pagination,
    
    // Filtros
    filters,
    
    // Estados
    isLoading,
    error,
    
    // Acciones
    changePage,
    changeLimit,
    changeStatusFilter,
    changeSearchTerm,
    refresh,
    reset,
    
    // Información adicional
    hasResults: results.length > 0,
    isEmpty: !isLoading && results.length === 0
  };
};

export default useResults;
