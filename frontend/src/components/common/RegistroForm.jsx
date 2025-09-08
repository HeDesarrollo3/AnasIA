import React, { useState } from 'react';
import InputField from '../ui/InputField';
import PasswordField from '../ui/PasswordField';
import Button from '../ui/Button';
import { validadoresRegistro } from '../../services/utils/validadores';
import useFormulario from '../../hooks/useForm';
import useAuth from '../../hooks/useAuth';
import useNotificaciones from '../../hooks/useNotificaciones';

const RegistroForm = ({ onRegistroExitoso, onCancelar }) => {
  const { registrar, cargando } = useAuth();
  const { mostrarExito, mostrarError } = useNotificaciones();
  const { valores, errores, onChange, esValido } = useFormulario(
    {
      first_name: '',
      last_name: '',
      username: '',
      email: '',
      password: '',
      password_confirm: ''
    },
    validadoresRegistro
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!esValido()) {
      return;
    }

    try {
      const resultado = await registrar(valores);
      
      if (resultado.ok) {
        mostrarExito(
          'Tu cuenta ha sido creada exitosamente. Redirigiendo al login...',
          { titulo: '¡Registro Completado!' }
        );
        setTimeout(() => {
          onRegistroExitoso && onRegistroExitoso();
        }, 1500);
      }
    } catch (error) {
      mostrarError('Error inesperado durante el registro', {
        titulo: 'Error de Registro'
      });
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            id="first_name"
            name="first_name"
            type="text"
            label="Nombre"
            value={valores.first_name}
            onChange={onChange}
            error={errores.first_name}
            placeholder="Ingresa tu nombre"
            required
          />
          
          <InputField
            id="last_name"
            name="last_name"
            type="text"
            label="Apellido"
            value={valores.last_name}
            onChange={onChange}
            error={errores.last_name}
            placeholder="Ingresa tu apellido"
            required
          />
        </div>

        <InputField
          id="username"
          name="username"
          type="text"
          label="Nombre de usuario"
          value={valores.username}
          onChange={onChange}
          error={errores.username}
          placeholder="Elige un nombre de usuario"
          required
        />

        <InputField
          id="email"
          name="email"
          type="email"
          label="Correo electrónico"
          value={valores.email}
          onChange={onChange}
          error={errores.email}
          placeholder="correo@ejemplo.com"
          required
        />

        <PasswordField
          id="password"
          name="password"
          label="Contraseña"
          value={valores.password}
          onChange={onChange}
          error={errores.password}
          placeholder="Crea una contraseña segura"
          required
        />

        <PasswordField
          id="password_confirm"
          name="password_confirm"
          label="Confirmar contraseña"
          value={valores.password_confirm}
          onChange={onChange}
          error={errores.password_confirm}
          placeholder="Repite tu contraseña"
          required
        />

        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <Button
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            disabled={cargando || !esValido()}
            loading={cargando}
          >
            {cargando ? 'Registrando...' : 'Registrar usuario'}
          </Button>
          
          {onCancelar && (
            <Button
              type="button"
              variant="outline"
              size="md"
              fullWidth
              onClick={onCancelar}
              disabled={cargando}
            >
              Cancelar
            </Button>
          )}
        </div>
      </form>

      <div className="mt-6 text-sm text-gray-600 dark:text-gray-400">
        <p className="font-medium mb-2">Requisitos de contraseña:</p>
        <ul className="list-disc list-inside space-y-1 text-xs">
          <li>Mínimo 8 caracteres</li>
          <li>Al menos una letra minúscula</li>
          <li>Al menos una letra mayúscula</li>
          <li>Al menos un número</li>
        </ul>
      </div>
    </div>
  );
};

export default RegistroForm;
