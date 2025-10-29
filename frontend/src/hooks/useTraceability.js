import { useState, useEffect, useCallback } from 'react';
import traceabilityService from '../services/api/traceabilityService';
import { 
  transformTraceabilityListFromBackend, 
  transformTraceabilityDetailFromBackend 
} from '../services/utils/traceabilityUtils';
import useNotificaciones from './useNotificaciones';

/**
 * Hook personalizado para manejar la lógica de trazabilidad
 * Gestiona la obtención de datos desde la API, paginación y detalles
 */
const useTraceability = () => {
  const { mostrarError } = useNotificaciones();

  // Estado para los datos
  const [data, setData] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // Estado para paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  // Estado para registro seleccionado (modal de detalles)
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  /**
   * Obtiene los registros de trazabilidad desde la API
   */
  const fetchTraceabilityData = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      const response = await traceabilityService.obtenerRegistros({
        page,
        limit: itemsPerPage
      });

      // Transformar datos del backend al formato del frontend
      const transformedData = transformTraceabilityListFromBackend(response.data);
      
      setData(transformedData);
      setTotalRecords(response.total);
      setTotalPages(response.totalPages);
      setCurrentPage(response.page);
    } catch (error) {
      console.error('Error al obtener datos de trazabilidad:', error);
      mostrarError(
        error.response?.data?.message || 'No se pudieron cargar los registros de trazabilidad',
        { titulo: 'Error al cargar datos' }
      );
      setData([]);
      setTotalRecords(0);
      setTotalPages(1);
    } finally {
      setIsLoading(false);
    }
  }, [itemsPerPage, mostrarError]);

  /**
   * Obtiene el detalle completo de un registro
   */
  const fetchTraceabilityDetail = useCallback(async (traceabilityId) => {
    setIsLoadingDetail(true);
    try {
      const response = await traceabilityService.obtenerDetallePorId(traceabilityId);
      
      // Transformar datos del backend al formato del frontend
      const transformedDetail = transformTraceabilityDetailFromBackend(response);
      
      setSelectedRecord(transformedDetail);
    } catch (error) {
      console.error(`Error al obtener detalle de trazabilidad ${traceabilityId}:`, error);
      mostrarError(
        error.response?.data?.message || 'No se pudo cargar el detalle del registro',
        { titulo: 'Error al cargar detalle' }
      );
      setSelectedRecord(null);
    } finally {
      setIsLoadingDetail(false);
    }
  }, [mostrarError]);

  /**
   * Carga inicial de datos
   */
  useEffect(() => {
    fetchTraceabilityData(currentPage);
  }, [fetchTraceabilityData, currentPage]);

  /**
   * Cambia de página
   */
  const changePage = useCallback((pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages && pageNumber !== currentPage) {
      setCurrentPage(pageNumber);
    }
  }, [totalPages, currentPage]);

  /**
   * Selecciona un registro para ver detalles
   * Carga el detalle completo desde la API
   */
  const selectRecord = useCallback((record) => {
    if (record && record.id) {
      fetchTraceabilityDetail(record.id);
    }
  }, [fetchTraceabilityDetail]);

  /**
   * Cierra el modal de detalles
   */
  const closeRecordDetails = useCallback(() => {
    setSelectedRecord(null);
  }, []);

  /**
   * Refresca los datos
   */
  const refresh = useCallback(() => {
    fetchTraceabilityData(currentPage);
  }, [fetchTraceabilityData, currentPage]);

  return {
    // Datos
    data,
    allData: data, // Para compatibilidad con componentes existentes
    totalRecords,
    isLoading,
    isLoadingDetail,
    
    // Paginación
    currentPage,
    totalPages,
    itemsPerPage,
    changePage,
    
    // Registro seleccionado
    selectedRecord,
    selectRecord,
    closeRecordDetails,
    
    // Utilidades
    refresh
  };
};

export default useTraceability;
