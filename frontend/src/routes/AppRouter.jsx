import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../pages/login/LoginPage';
import DashboardLayout from '../components/layout/DashboardLayout';
import DashboardHome from '../pages/Dashboard/DashboardHome';
import DashboardAnas from '../pages/Dashboard/DashboardAnas';
import DashboardReports from '../pages/Dashboard/DashboardReports';
import DashboardTraceability from '../pages/Dashboard/DashboardTraceability';
import DashboardAnalytics from '../pages/Dashboard/DashboardAnalytics';
import DashboardUserManagement from '../pages/Dashboard/DashboardUserManagement';
import NotFoundPage from '../pages/NotFound/NotFoundPage';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ProtectedRoute from './auth/ProtectedRoute';
import useAuth from '../hooks/useAuth';

/**
 * Componente que maneja la redirección inteligente desde la ruta raíz
 * Si el usuario está autenticado, lo lleva al dashboard
 * Si no, lo lleva al login
 */
const HomeRedirect = () => {
  const { autenticado, inicializando } = useAuth();
  
  // Mientras se inicializa la sesión, no redirigir para evitar parpadeos
  if (inicializando) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner size="lg" type="circle" color="primary" />
        <span className="ml-3 text-gray-600">Iniciando aplicación...</span>
      </div>
    );
  }
  
  // Redirigir según el estado de autenticación
  return <Navigate to={autenticado ? '/dashboard/inicio' : '/login'} replace />;
};

/**
 * Router principal de la aplicación
 * Define todas las rutas y navegación de la aplicación
 */
const AppRouter = () => {
  return (
    <Router>
      <Routes>
        {/* Ruta raíz con redirección inteligente */}
        <Route path="/" element={<HomeRedirect />} />
        
        {/* Ruta de login */}
        <Route path="/login" element={<LoginPage />} />
        
        {/* Rutas del dashboard - protegidas */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          {/* Ruta por defecto del dashboard redirige a inicio */}
          <Route index element={<Navigate to="/dashboard/inicio" replace />} />
          <Route path="inicio" element={<DashboardHome />} />
          <Route path="anas" element={<DashboardAnas />} />
          <Route path="reportes" element={<DashboardReports />} />
          <Route path="trazabilidad" element={<DashboardTraceability />} />
          <Route path="analisis" element={<DashboardAnalytics />} />
          <Route path="gestion-usuarios" element={<DashboardUserManagement />} />
        </Route>
        
        {/* Ruta 404 - página no encontrada */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
};

export default AppRouter;
