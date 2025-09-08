import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import BrandingSection from '../../components/layout/BrandingSection';
import LoginHeader from '../../components/common/LoginHeader';
import LoginForm from '../../components/common/LoginForm';
import useAuth from '../../hooks/useAuth';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

/**
 * Página principal de Login
 * Combina todos los componentes para crear la interfaz completa
 * Redirige automáticamente al dashboard si el usuario ya está autenticado
 */
const LoginPage = () => {
  const navigate = useNavigate();
  const { autenticado, inicializando } = useAuth();

  // Redirigir si ya está autenticado
  useEffect(() => {
    if (!inicializando && autenticado) {
      navigate('/dashboard/inicio', { replace: true });
    }
  }, [autenticado, inicializando, navigate]);

  // Mostrar loading mientras se inicializa la sesión
  if (inicializando) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner size="lg" type="circle" color="primary" />
        <span className="ml-3 text-gray-600">Inicializando sesión...</span>
      </div>
    );
  }

  // Si ya está autenticado, no mostrar el formulario de login
  if (autenticado) {
    return null;
  }

  const handleLogin = (formData) => {
    // Redirigir al dashboard después del login exitoso
    navigate('/dashboard');
  };

  return (
    <AuthLayout 
      brandingContent={<BrandingSection />}
    >
      <LoginHeader />
      <LoginForm onSubmit={handleLogin} />
    </AuthLayout>
  );
};

export default LoginPage;
