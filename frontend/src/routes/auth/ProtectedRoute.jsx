import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

/**
 * Componente para proteger rutas que requieren autenticación
 * Redirige al login si el usuario no está autenticado
 */
const ProtectedRoute = ({ children }) => {
  const { autenticado, inicializando } = useAuth();
  const location = useLocation();

  // Mostrar loading mientras se verifica la autenticación
  if (inicializando) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner size="lg" type="circle" color="primary" />
        <span className="ml-3 text-gray-600">Verificando autenticación...</span>
      </div>
    );
  }

  // Si no está autenticado, redirigir al login
  if (!autenticado) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Si está autenticado, mostrar el contenido
  return children;
};

export default ProtectedRoute;
