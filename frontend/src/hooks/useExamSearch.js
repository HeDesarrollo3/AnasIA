import { useState } from 'react';
import { searchExams, paginateResults, simulateDelay } from '../utils/examUtils';

/**
 * Hook personalizado para manejar búsquedas de exámenes
 * Centraliza la lógica de búsqueda, paginación y estados de carga
 */
export const useExamSearch = (examData, pageSize = 5) => {
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const handleSearch = async (searchData) => {
    setIsLoading(true);
    setHasSearched(true);
    
    try {
      // Simular delay de búsqueda
      await simulateDelay(800);
      
      // Buscar exámenes usando la utilidad centralizada
      const results = searchExams(examData, searchData.patientName, searchData.patientDocument);
      
      // Paginar resultados usando la utilidad centralizada
      const paginatedData = paginateResults(results, 1, pageSize);
      
      setSearchResults(paginatedData.results);
      setCurrentPage(1);
      setTotalPages(paginatedData.totalPages);
      setTotalItems(results.length);
    } catch (error) {
      console.error('Error en búsqueda:', error);
      setSearchResults([]);
      setCurrentPage(1);
      setTotalPages(1);
      setTotalItems(0);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    
    setCurrentPage(newPage);
    
    // Re-buscar para la nueva página
    // En una aplicación real, esto sería optimizado con cache
    const allResults = searchExams(examData, '', ''); // Simplificado para demo
    const paginatedData = paginateResults(allResults, newPage, pageSize);
    setSearchResults(paginatedData.results);
  };

  const resetSearch = () => {
    setSearchResults([]);
    setHasSearched(false);
    setCurrentPage(1);
    setTotalPages(1);
    setTotalItems(0);
  };

  return {
    // Estados
    searchResults,
    isLoading,
    hasSearched,
    currentPage,
    totalPages,
    totalItems,
    
    // Métodos
    handleSearch,
    handlePageChange,
    resetSearch
  };
};