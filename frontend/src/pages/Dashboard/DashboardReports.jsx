import React, { useState } from 'react';
import { colors } from '../../config/colors';
import reportsService from '../../services/api/reportsService';
import { formatearFecha } from '../../services/utils/dateUtils';
import PatientSearchForm from '../../components/reports/PatientSearchForm';
import ExamResultsTable from '../../components/reports/ExamResultsTable';
import ReportModal from '../../components/reports/ReportModal';

const DashboardReports = () => {
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [lastSearchParams, setLastSearchParams] = useState(null);
  const [searchError, setSearchError] = useState(null);

  const pageSize = 5;

  const handleSearch = async (searchData) => {
    setIsLoading(true);
    setHasSearched(true);
    setSearchError(null);
    
    try {
      // Guardar parámetros de búsqueda para paginación
      setLastSearchParams(searchData);
      
      // Buscar reportes usando el servicio real
      const response = await reportsService.buscarReportes({
        patientName: searchData.patientName,
        patientDocument: searchData.patientDocument,
        page: 1,
        limit: pageSize
      });
      
      // Formatear solo la fecha para mostrar en tabla
      const resultsWithFormattedDate = response.data.map(report => ({
        ...report,
        id: report.resultId, // Para compatibilidad con componentes
        dateTime: formatearFecha(report.dateAndHour)
      }));
      
      setSearchResults(resultsWithFormattedDate);
      setCurrentPage(response.page);
      setTotalPages(response.totalPages);
      setTotalItems(response.total);
    } catch (error) {
      console.error('Error en búsqueda:', error);
      setSearchError('Error al buscar reportes');
      setSearchResults([]);
      setCurrentPage(1);
      setTotalPages(1);
      setTotalItems(0);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = async (newPage) => {
    if (newPage < 1 || newPage > totalPages || !lastSearchParams) return;
    
    setIsLoading(true);
    setSearchError(null);
    
    try {
      const response = await reportsService.buscarReportes({
        patientName: lastSearchParams.patientName,
        patientDocument: lastSearchParams.patientDocument,
        page: newPage,
        limit: pageSize
      });
      
      const resultsWithFormattedDate = response.data.map(report => ({
        ...report,
        id: report.resultId,
        dateTime: formatearFecha(report.dateAndHour)
      }));
      
      setSearchResults(resultsWithFormattedDate);
      setCurrentPage(response.page);
      setTotalPages(response.totalPages);
      setTotalItems(response.total);
    } catch (error) {
      console.error('Error al cambiar de página:', error);
      setSearchError('Error al cargar la página');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewReport = (report) => {
    setSelectedReportId(report.id || report.resultId);
    setShowReportModal(true);
  };

  const closeReportModal = () => {
    setShowReportModal(false);
    setSelectedReportId(null);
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
          Busque y consulte informes de los exámenes finalizados
        </p>
      </div>
      
      {/* Formulario de búsqueda */}
      <PatientSearchForm
        onSearch={handleSearch}
        isLoading={isLoading}
      />
      
      {/* Mensaje de error si existe */}
      {searchError && hasSearched && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {searchError}
        </div>
      )}
      
      {/* Tabla de resultados */}
      {hasSearched && (
        <ExamResultsTable
          results={searchResults}
          isLoading={isLoading}
          onViewReport={handleViewReport}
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
        reportId={selectedReportId}
      />
    </div>
  );
};

export default DashboardReports;
