import React, { useEffect } from 'react';
import InputField from '../ui/InputField';
import PasswordField from '../ui/PasswordField';
import Button from '../ui/Button';
import Checkbox from '../ui/Checkbox';
import { useNavigate, useLocation } from 'react-router-dom';
import { validadoresLogin } from '../../services/utils/validadores';
import useAuth from '../../hooks/useAuth';
import useFormulario from '../../hooks/useForm';

/**
 * Componente del formulario de login
 * Maneja el estado del formulario y la validación básica
 */
const LoginForm = () => {
  // Hooks de autenticación y formulario
  const { iniciarSesion, cargando, mostrarError } = useAuth();
  const { valores, errores, onChange, esValido } = useFormulario(
    { username: '', password: '' },
    validadoresLogin
  );
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Componente montado, sin necesidad de estado adicional
    // El useEffect se mantiene para consistencia con dependencias
  }, [location.state, navigate, location.pathname]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar formulario antes de enviar
    if (!esValido()) {
      return;
    }
    
    try {
      const resultado = await iniciarSesion(valores.username, valores.password);
      
      if (resultado.ok) {
        // La notificación de éxito se maneja en el AuthContext
        // El useEffect en LoginPage maneja la navegación automáticamente
        // NO navegar aquí para evitar doble navegación
      }
      // Los errores ya se manejan automáticamente en el AuthContext con notificaciones
    } catch (error) {
      mostrarError('Error inesperado en login', {
        titulo: 'Error de Login',
        autoCloseMs: 4000
      });
    }
  };

  return (
    <div className="max-w-sm w-full pl-8 ml-20">
      {/* Formulario de login */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Campo de usuario */}
        <InputField
          id="username"
          name="username"
          type="text"
          value={valores.username}
          onChange={onChange}
          label="Nombre de usuario"
          placeholder="Ingrese su usuario"
          error={errores.username}
          disabled={cargando}
          required
        />
        
        {/* Campo de contraseña */}
        <PasswordField
          id="password"
          name="password"
          value={valores.password}
          onChange={onChange}
          label="Contraseña"
          placeholder="Ingrese su contraseña"
          error={errores.password}
          disabled={cargando}
          required
        />
        
        <div className="flex justify-start items-center mb-8 text-sm">
          <Checkbox
            id="remember"
            name="remember"
            label="Recordar"
            checked={valores.remember}
            onChange={onChange}
          />
        </div>
        
        <div className="flex justify-center">
          <Button
            type="submit"
            variant="primary"
            width="3/5"
            disabled={cargando}
            loading={cargando}
          >
            Iniciar sesión
          </Button>
        </div>
      </form>
    </div>
  );
};

export default LoginForm;
