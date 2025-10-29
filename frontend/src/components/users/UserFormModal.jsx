import React from 'react';
import { colors } from '../../config/colors';
import Button from '../ui/Button';
import ModalBase from '../ui/ModalBase';
import ModalInput from '../ui/ModalInput';
import ModalSelect from '../ui/ModalSelect';
import ModalPasswordField from '../ui/ModalPasswordField';
import useNotificaciones from '../../hooks/useNotificaciones';
import usersService from '../../services/api/usersService';
import { 
  validadoresCrearUsuario,
  validadoresActualizarUsuario,
  roleFrontendToBackend,
  statusFrontendToBackend 
} from '../../services/utils/userValidators';
import { obtenerFechaHoraActual } from '../../services/utils/dateUtils';
import { User, Mail, Briefcase, CreditCard, Shield, Key, Calendar, UserPlus } from 'lucide-react';

/**
 * Modal para crear o editar usuarios
 * Diseño elegante y amigable usando componentes reutilizables
 */

const UserFormModal = ({ isOpen, onClose, user, onSave }) => {
  const { mostrarError } = useNotificaciones();

  const [formData, setFormData] = React.useState({
    fullName: '',
    username: '',
    email: '',
    position: '',
    professionalCard: '',
    role: 'Estándar',
    status: 'Activo',
    joinDate: obtenerFechaHoraActual(),
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = React.useState({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const isEditMode = !!user;

  React.useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        username: user.username || '',
        email: user.email || '',
        position: user.position || '',
        professionalCard: user.professionalCard || '',
        role: user.role || 'Estándar',
        status: user.status || 'Activo',
        joinDate: user.joinDate || obtenerFechaHoraActual(),
        password: '',
        confirmPassword: '',
      });
    } else {
      setFormData({
        fullName: '',
        username: '',
        email: '',
        position: '',
        professionalCard: '',
        role: 'Estándar',
        status: 'Activo',
        joinDate: obtenerFechaHoraActual(),
        password: '',
        confirmPassword: '',
      });
    }
    setErrors({});
  }, [user, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Validación en tiempo real
    if (errors[name]) {
      const validadores = isEditMode ? validadoresActualizarUsuario : validadoresCrearUsuario;
      const validador = validadores[name];
      
      if (validador) {
        const error = validador(value, formData);
        setErrors(prev => ({ 
          ...prev, 
          [name]: error || '' 
        }));
      } else {
        setErrors(prev => ({ ...prev, [name]: '' }));
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const validadores = isEditMode ? validadoresActualizarUsuario : validadoresCrearUsuario;

    // Validar cada campo usando los validadores centralizados
    Object.keys(validadores).forEach(campo => {
      const validador = validadores[campo];
      const valor = formData[campo];
      
      // En modo edición, solo validar si el campo tiene valor
      if (isEditMode && !valor) {
        return;
      }
      
      const error = validador(valor, formData);
      if (error) {
        newErrors[campo] = error;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);

      if (isEditMode) {
        // Actualizar usuario existente
        const dataToUpdate = {};
        
        // Solo enviar campos que han cambiado
        if (formData.fullName !== user.fullName) dataToUpdate.fullName = formData.fullName;
        if (formData.email !== user.email) dataToUpdate.email = formData.email;
        if (formData.position !== user.position) dataToUpdate.position = formData.position;
        if (formData.professionalCard !== user.professionalCard) {
          dataToUpdate.professionalCard = formData.professionalCard;
        }
        
        // Convertir rol y estado al formato del backend
        const roleBackend = roleFrontendToBackend(formData.role);
        const statusBackend = statusFrontendToBackend(formData.status);
        
        if (roleBackend !== roleFrontendToBackend(user.role)) {
          dataToUpdate.role = roleBackend;
        }
        if (statusBackend !== statusFrontendToBackend(user.status)) {
          dataToUpdate.isActive = statusBackend;
        }

        // Solo hacer la petición si hay cambios
        if (Object.keys(dataToUpdate).length > 0) {
          await usersService.actualizarUsuario(user.id, dataToUpdate);
        }
      } else {
        // Crear nuevo usuario
        const newUserData = {
          username: formData.username,
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
          position: formData.position,
          professionalCard: formData.professionalCard,
          role: roleFrontendToBackend(formData.role),
        };

        await usersService.crearUsuario(newUserData);
      }

      onSave(formData);
      onClose();
    } catch (error) {
      mostrarError(error.message || 'Error al guardar el usuario');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <ModalBase
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Editar Usuario' : 'Nuevo Usuario'}
      subtitle={isEditMode 
        ? 'Actualice la información del usuario' 
        : 'Complete los datos para crear un nuevo usuario'}
      icon={UserPlus}
      footer={
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Guardando...' : (isEditMode ? 'Guardar Cambios' : 'Crear Usuario')}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="px-8 py-6">
        {/* Sección: Información Personal */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div 
              className="w-1 h-5 rounded-full"
              style={{ backgroundColor: colors.primary.red }}
            />
            <h3 
              className="text-lg font-semibold"
              style={{ color: colors.text.dark }}
            >
              Información Personal
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ModalInput
              icon={User}
              label="Nombre Completo"
              id="fullName"
              name="fullName"
              placeholder="Ej: Dr. Juan Pérez"
              value={formData.fullName}
              onChange={handleChange}
              error={errors.fullName}
              required
            />
            <ModalInput
              icon={User}
              label="Nombre de Usuario"
              id="username"
              name="username"
              placeholder="Ej: jperez"
              value={formData.username}
              onChange={handleChange}
              error={errors.username}
              required
            />
            <ModalInput
              icon={Mail}
              label="Correo Electrónico"
              id="email"
              name="email"
              type="email"
              placeholder="correo@ejemplo.com"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              required
            />
            {!isEditMode && (
              <div className="flex items-center px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50">
                <Calendar size={18} className="mr-2.5" style={{ color: colors.text.secondary }} />
                <div>
                  <p className="text-xs font-medium" style={{ color: colors.text.secondary }}>
                    Fecha de Creación
                  </p>
                  <p className="text-sm font-medium mt-0.5" style={{ color: colors.text.primary }}>
                    {formData.joinDate}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sección: Información Profesional */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div 
              className="w-1 h-5 rounded-full"
              style={{ backgroundColor: colors.primary.red }}
            />
            <h3 
              className="text-lg font-semibold"
              style={{ color: colors.text.dark }}
            >
              Información Profesional
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ModalSelect
              icon={Briefcase}
              label="Cargo"
              id="position"
              name="position"
              placeholder="Seleccione un cargo"
              value={formData.position}
              onChange={handleChange}
              error={errors.position}
              required
              options={[
                'Médico Internista',
                'Médico General',
                'Técnico de Laboratorio',
                'Tecnólogo en Laboratorio',
                'Auxiliar de Enfermería',
                'Bacteriólogo',
                'Otro'
              ]}
            />
            <ModalInput
              icon={CreditCard}
              label="Tarjeta Profesional"
              id="professionalCard"
              name="professionalCard"
              placeholder="Ej: MP-12345"
              value={formData.professionalCard}
              onChange={handleChange}
              error={errors.professionalCard}
            />
          </div>
        </div>

        {/* Sección: Permisos y Acceso */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <div 
              className="w-1 h-5 rounded-full"
              style={{ backgroundColor: colors.primary.red }}
            />
            <h3 
              className="text-lg font-semibold"
              style={{ color: colors.text.dark }}
            >
              Permisos y Acceso
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ModalSelect
              icon={Shield}
              label="Rol del Sistema"
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              options={['Estándar', 'Administrador']}
            />
            {isEditMode && (
              <ModalSelect
                icon={Shield}
                label="Estado"
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                options={['Activo', 'Inactivo']}
              />
            )}
          </div>
        </div>

        {/* Sección: Seguridad - Solo para nuevo usuario */}
        {!isEditMode && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <div 
                className="w-1 h-5 rounded-full"
                style={{ backgroundColor: colors.primary.red }}
              />
              <h3 
                className="text-lg font-semibold"
                style={{ color: colors.text.dark }}
              >
                Seguridad
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ModalPasswordField
                icon={Key}
                label="Contraseña"
                id="password"
                name="password"
                placeholder="Mínimo 6 caracteres"
                value={formData.password}
                onChange={handleChange}
                error={errors.password}
                required
              />
              <ModalPasswordField
                icon={Key}
                label="Confirmar Contraseña"
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Repita la contraseña"
                value={formData.confirmPassword}
                onChange={handleChange}
                error={errors.confirmPassword}
                required
              />
            </div>
          </div>
        )}
      </form>
    </ModalBase>
  );
};

export default UserFormModal;
