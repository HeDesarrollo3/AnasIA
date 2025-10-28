import React, { useState, useEffect } from 'react';
import { colors } from '../../config/colors';
import Button from '../../components/ui/Button';
import Pagination from '../../components/ui/Pagination';
import ResultWithPattern from '../../components/ui/ResultWithPattern';
import ExamDetailModal from '../../components/common/ExamDetailModal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import useNotificaciones from '../../hooks/useNotificaciones';
import useResults from '../../hooks/useResults';
import { transformBackendResultsToFrontend } from '../../services/utils/resultsUtils';

const DashboardHome = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedExam, setSelectedExam] = useState(null);
  const { mostrarExito, mostrarError } = useNotificaciones();

  // Hook para obtener resultados pendientes del backend
  const {
    allResults,
    pagination,
    isLoading,
    error,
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
    
    const searchLower = searchTerm.toLowerCase();
    const patientName = item.patientName?.toLowerCase() || '';
    const cedula = item.cedula || '';
    
    return patientName.includes(searchLower) || cedula.includes(searchLower);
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

  const handleViewDetails = (exam) => {
    setSelectedExam(exam);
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
            <div className="relative mr-4">
              <input
                type="text"
                placeholder="Buscar paciente..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="border border-gray-300 rounded-md py-2 px-4 pr-10 focus:outline-none focus:ring-2 focus:border-transparent"
                style={{ 
                  focusRingColor: colors.primary.red,
                  '--tw-ring-color': colors.primary.red
                }}
              />
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-5 w-5 text-gray-400 absolute right-3 top-2.5" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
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
                      Fecha y Hora
                    </th>
                    <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
                      Resultado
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
                      className="border-b transition-colors hover:bg-red-25"
                      style={{
                        ':hover': {
                          backgroundColor: 'rgba(154, 38, 43, 0.05)'
                        }
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(154, 38, 43, 0.05)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <td className="py-3 px-4 text-sm text-gray-700 text-left">
                        {item.patientName}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700 text-center">
                        ({item.documentType}) {item.cedula}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700 text-center">
                        {item.dateTime}
                      </td>
                      <td className="py-3 px-4 text-sm text-center">
                        <ResultWithPattern 
                          pattern={item.pattern}
                          result={item.result}
                          confidence={item.confidence}
                        />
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
      />
    </div>
  );
};

export default DashboardHome;
