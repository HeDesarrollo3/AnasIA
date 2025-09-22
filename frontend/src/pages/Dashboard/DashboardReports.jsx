import React, { useState } from 'react';
import { colors } from '../../config/colors';
import { 
  searchExams, 
  paginateResults, 
  simulateDelay 
} from '../../services/utils/examUtils';
import { examTestData, generateRecentSearches } from '../../services/data/examTestData';
import PatientSearchForm from '../../components/reports/PatientSearchForm';
import ExamResultsTable from '../../components/reports/ExamResultsTable';
import RecentSearchesTable from '../../components/reports/RecentSearchesTable';
import ReportModal from '../../components/reports/ReportModal';

const DashboardReports = () => {
  // Datos de prueba y búsquedas recientes
  const recentSearchesData = generateRecentSearches(5);

  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [selectedExam, setSelectedExam] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);

  const pageSize = 5;

  const handleSearch = async (searchData) => {
    setIsLoading(true);
    setHasSearched(true);
    
    try {
      // Simular delay de búsqueda
      await simulateDelay(800);
      
      // Buscar exámenes usando la utilidad centralizada
      const results = searchExams(examTestData, searchData.patientName, searchData.patientDocument);
      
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
    const allResults = searchExams(examTestData, '', ''); // Simplificado para demo
    const paginatedData = paginateResults(allResults, newPage, pageSize);
    setSearchResults(paginatedData.results);
  };

  const handleViewReport = (exam) => {
    setSelectedExam(exam);
    setShowReportModal(true);
  };

  const handleDownloadReport = (exam) => {
    // Simular descarga del reporte
    const link = document.createElement('a');
    link.href = '#';
    link.download = `Reporte_${exam.patientName.replace(/\s+/g, '_')}_${exam.dateTime.split('T')[0]}.pdf`;
    link.click();
    
    // Opcional: mostrar notificación de descarga
    console.log(`Descargando reporte para ${exam.patientName}`);
  };

  const closeReportModal = () => {
    setShowReportModal(false);
    setSelectedExam(null);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 
          className="text-2xl font-bold"
          style={{ color: colors.primary.red }}
        >
          Reportes de Exámenes
        </h1>
        <p className="text-gray-600 mt-2">
          Busque y genere informes de los exámenes realizados
        </p>
      </div>
      
      {/* Formulario de búsqueda */}
      <PatientSearchForm
        onSearch={handleSearch}
        isLoading={isLoading}
      />
      
      {/* Tabla de búsquedas recientes - se muestra al entrar a la interfaz */}
      {!hasSearched && (
        <RecentSearchesTable 
          recentSearches={recentSearchesData} 
          onViewReport={handleViewReport}
          onDownloadReport={handleDownloadReport}
        />
      )}
      
      {/* Tabla de resultados */}
      {hasSearched && (
        <ExamResultsTable
          results={searchResults}
          isLoading={isLoading}
          onViewReport={handleViewReport}
          onDownloadReport={handleDownloadReport}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={pageSize}
          onPageChange={handlePageChange}
        />
      )}
      
      {/* Modal de reporte */}
      <ReportModal
        isOpen={showReportModal}
        onClose={closeReportModal}
        examData={selectedExam}
      />
    </div>
  );
};

export default DashboardReports;
