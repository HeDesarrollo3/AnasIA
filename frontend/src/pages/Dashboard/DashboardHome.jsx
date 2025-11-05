import React, { useState } from 'react';
import { colors } from '../../config/colors';
import Button from '../../components/ui/Button';
import Pagination from '../../components/ui/Pagination';
import ExamDetailModal from '../../components/common/ExamDetailModal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import SearchInput from '../../components/ui/SearchInput';
import useNotificaciones from '../../hooks/useNotificaciones';
import useResults from '../../hooks/useResults';
import resultsService from '../../services/api/resultsService';
import { transformBackendResultsToFrontend } from '../../services/utils/resultsUtils';
import { includesIgnoringAccents } from '../../services/utils/stringUtils';

const DashboardHome = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedExam, setSelectedExam] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const { mostrarExito, mostrarError } = useNotificaciones();

  // Hook para obtener resultados pendientes del backend
  const {
    allResults,
    pagination,
    isLoading,
    changePage,
    changeSearchTerm,
    refresh
  } = useResults({
    initialPage: 1,
    initialLimit: 5,
    initialStatus: 'PENDING', // Solo resultados pendientes
    autoLoad: true,
    showErrorNotifications: true // Habilitar notificaciones de error automáticas
  });

  // Transformar datos del backend al formato del frontend
  const transformedResults = transformBackendResultsToFrontend(allResults);

  // Filtrar por término de búsqueda (local)
  const filteredResults = transformedResults.filter(item => {
    if (!searchTerm) return true;
    
    const searchNormalized = searchTerm.trim();
    const patientName = item.patientName || '';
    const cedula = item.cedula || '';
    
    return includesIgnoringAccents(patientName, searchNormalized) || cedula.includes(searchNormalized);
  });

  // Manejar cambio en término de búsqueda
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    changeSearchTerm(e.target.value);
  };

  const handleVerify = async (id) => {
    try {
      // TODO: Implementar lógica de verificación (actualizar estado en backend)
      // await resultsService.actualizarResultado(id, { status: 'VERIFIED' });
      
      mostrarExito('Examen verificado exitosamente', {
        titulo: 'Verificación Completada'
      });
      
      // Recargar datos
      refresh();
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'No se pudo verificar el examen. Por favor, intenta nuevamente.';
      mostrarError(errorMessage, {
        titulo: 'Error al verificar'
      });
    }
  };

  /**
   * Carga los detalles completos del examen incluyendo predicciones
   */
  const handleViewDetails = async (exam) => {
    setIsLoadingDetails(true);
    try {
      // Cargar detalles completos desde el backend
      const examDetails = await resultsService.obtenerResultadoPorId(exam.id);
      setSelectedExam(examDetails);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'No se pudieron cargar los detalles del examen.';
      mostrarError(errorMessage, {
        titulo: 'Error al cargar detalles'
      });
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleCloseModal = () => {
    setSelectedExam(null);
  };

  const handlePageChange = (page) => {
    changePage(page);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 
          className="text-2xl font-bold text-left"
          style={{ color: colors.primary.red }}
        >
          Inicio
        </h1>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 
              className="text-xl font-semibold text-left"
              style={{ color: colors.primary.red }}
            >
              Lista de exámenes pendientes
            </h2>
            <p className="text-gray-600 text-sm mt-1">
              Resultados que requieren verificación profesional
            </p>
          </div>
          <div className="flex items-center">
            <SearchInput
              id="search-patients"
              placeholder="Buscar paciente..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="w-64"
            />
          </div>
        </div>
        
        {/* Estado de carga */}
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <LoadingSpinner />
          </div>
        )}

        {/* Estado vacío */}
        {!isLoading && filteredResults.length === 0 && (
          <EmptyState 
            message={searchTerm 
              ? "No se encontraron exámenes con ese criterio de búsqueda" 
              : "No hay exámenes pendientes en este momento"
            }
          />
        )}

        {/* Tabla de resultados */}
        {!isLoading && filteredResults.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr
                    style={{ backgroundColor: 'rgba(154, 38, 43, 0.1)' }}
                  >
                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-700">
                      Nombre del paciente
                    </th>
                    <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
                      Documento
                    </th>
                    <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
                      Teléfono/Correo
                    </th>
                    <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
                      Fecha y Hora
                    </th>
                    <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredResults.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b transition-colors hover:bg-gray-50"
                    >
                      <td className="py-3 px-4 text-sm text-gray-700 text-left">
                        {item.patientName}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700 text-center">
                        ({item.documentType}) {item.cedula}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col items-center gap-1">
                          {item.patientEmail && item.patientPhoneNumber ? (
                            <>
                              <div className="text-sm truncate" style={{ color: colors.text.dark }}>
                                {item.patientEmail}
                              </div>
                              <div className="text-sm truncate" style={{ color: colors.text.secondary }}>
                                {item.patientPhonePrefix} {item.patientPhoneNumber}
                              </div>
                            </>
                          ) : item.patientEmail ? (
                            <div className="text-sm truncate" style={{ color: colors.text.dark }}>
                              {item.patientEmail}
                            </div>
                          ) : item.patientPhoneNumber ? (
                            <div className="text-sm truncate" style={{ color: colors.text.dark }}>
                              {item.patientPhonePrefix} {item.patientPhoneNumber}
                            </div>
                          ) : (
                            <div className="text-sm" style={{ color: colors.text.secondary }}>
                              -
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700 text-center">
                        {item.dateTime}
                      </td>
                      <td className="py-3 px-4 text-sm text-center">
                        <Button
                          variant="primary"
                          size="table"
                          onClick={() => handleViewDetails(item)}
                        >
                          Ver detalles
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="mt-6">
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                totalItems={pagination.total}
                itemsPerPage={pagination.limit}
                onPageChange={handlePageChange}
              />
            </div>
          </>
        )}
      </div>

      {/* Modal de detalles del examen */}
      <ExamDetailModal 
        exam={selectedExam}
        onClose={handleCloseModal}
        onVerify={handleVerify}
        isLoading={isLoadingDetails}
      />
    </div>
  );
};

export default DashboardHome;
