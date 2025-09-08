import React from 'react';
import { colors } from '../../config/colors';

const DashboardTraceability = () => {
  return (
    <div>
      <div className="mb-6">
        <h1 
          className="text-2xl font-bold"
          style={{ color: colors.primary.red }}
        >
          Trazabilidad del Sistema
        </h1>
        <p className="text-gray-600 mt-2">
          Registro de todas las pruebas realizadas por los usuarios
        </p>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-16 w-16 mx-auto text-gray-400 mb-4" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C20.832 18.477 19.246 18 17.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              Sección en desarrollo
            </h3>
            <p className="text-gray-500">
              Esta funcionalidad estará disponible próximamente
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardTraceability;
