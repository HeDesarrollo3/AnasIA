import React, { useState } from 'react';
import { colors } from '../../config/colors';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Pagination from '../../components/ui/Pagination';
import ResultWithPattern from '../../components/ui/ResultWithPattern';
import useNotificaciones from '../../hooks/useNotificaciones';

const DashboardHome = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const { mostrarInfo } = useNotificaciones();

  // Datos de prueba para la tabla
  const testData = [
    {
      id: 1,
      patientName: 'María Rodríguez',
      cedula: '1098765432',
      dateTime: '2025-05-15 09:30',
      testType: "ANA's",
      result: 'POSITIVO',
      confidence: 95,
      pattern: 'Nuclear',
      resultType: 'success'
    },
    {
      id: 2,
      patientName: 'Juan Pérez',
      cedula: '1087654321',
      dateTime: '2025-05-15 10:15',
      testType: "ANA's",
      result: 'NEGATIVO',
      confidence: 87,
      pattern: 'Negativo',
      resultType: 'danger'
    },
    {
      id: 3,
      patientName: 'Carlos Gómez',
      cedula: '1076543210',
      dateTime: '2025-05-15 11:00',
      testType: "ANA's",
      result: 'POSITIVO',
      confidence: 78,
      pattern: 'Mitótico',
      resultType: 'warning'
    },
    {
      id: 4,
      patientName: 'Ana Martínez',
      cedula: '1065432109',
      dateTime: '2025-05-15 11:45',
      testType: "ANA's",
      result: 'POSITIVO',
      confidence: 92,
      pattern: 'Citoplasmático',
      resultType: 'success'
    },
    {
      id: 5,
      patientName: 'Pedro Sánchez',
      cedula: '1054321098',
      dateTime: '2025-05-15 12:30',
      testType: "ANA's",
      result: 'NEGATIVO',
      confidence: 89,
      pattern: 'Negativo',
      resultType: 'danger'
    },
    {
      id: 6,
      patientName: 'Laura García',
      cedula: '1043210987',
      dateTime: '2025-05-15 13:15',
      testType: "ANA's",
      result: 'POSITIVO',
      confidence: 85,
      pattern: 'Nuclear',
      resultType: 'warning'
    },
    {
      id: 7,
      patientName: 'Miguel Torres',
      cedula: '1032109876',
      dateTime: '2025-05-15 14:00',
      testType: "ANA's",
      result: 'NEGATIVO',
      confidence: 91,
      pattern: 'Negativo',
      resultType: 'danger'
    }
  ];

  // Filtrar datos
  const filteredData = testData.filter(item => {
    const matchesSearch = item.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.cedula.includes(searchTerm);
    const matchesFilter = !filterType || item.testType === filterType;
    return matchesSearch && matchesFilter;
  });

  // Paginación
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  const handleVerify = (id) => {
    mostrarInfo('Iniciando proceso de verificación...', {
      titulo: 'Verificación'
    });
    // TODO: Implementar lógica de verificación
  };

  const handleViewDetails = (id) => {
    mostrarInfo('Cargando detalles del análisis...', {
      titulo: 'Ver Detalles'
    });
    // TODO: Implementar lógica para ver detalles
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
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
                onChange={(e) => setSearchTerm(e.target.value)}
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
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:border-transparent"
              style={{ 
                focusRingColor: colors.primary.red,
                '--tw-ring-color': colors.primary.red
              }}
            >
              <option value="">Todos los tipos</option>
              <option value="ANA's">ANA's</option>
            </select>
          </div>
        </div>
        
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
                  Cédula
                </th>
                <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
                  Fecha y hora
                </th>
                <th className="py-3 px-4 text-center text-sm font-semibold text-gray-700">
                  Prueba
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
              {paginatedData.map((item) => (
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
                    {item.cedula}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-700 text-center">
                    {item.dateTime}
                  </td>
                  <td className="py-3 px-4 text-sm text-center">
                    <Badge type="info">
                      {item.testType}
                    </Badge>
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
                      onClick={() => handleVerify(item.id)}
                      className="mr-2"
                    >
                      Verificar
                    </Button>
                    <Button
                      variant="secondary"
                      size="table"
                      onClick={() => handleViewDetails(item.id)}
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
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredData.length}
            itemsPerPage={itemsPerPage}
            onPageChange={handlePageChange}
          />
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
