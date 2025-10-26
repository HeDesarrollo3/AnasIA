import React from 'react';
import { colors } from '../../config/colors';
import Button from '../ui/Button';
import InputField from '../ui/InputField';
import { X } from 'lucide-react';

/**
 * Modal para crear o editar usuarios
 */
const UserFormModal = ({ isOpen, onClose, user, onSave }) => {
  const getCurrentDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const [formData, setFormData] = React.useState({
    fullName: '',
    username: '',
    email: '',
    position: '',
    professionalCard: '',
    role: 'Estándar',
    status: 'Activo',
    joinDate: getCurrentDateTime(),
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = React.useState({});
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
        joinDate: user.joinDate || getCurrentDateTime(),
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
        joinDate: getCurrentDateTime(),
        password: '',
        confirmPassword: '',
      });
    }
    setErrors({});
  }, [user, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Limpiar error del campo al escribir
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'El nombre completo es requerido';
    }

    if (!formData.username.trim()) {
      newErrors.username = 'El nombre de usuario es requerido';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    if (!formData.position.trim()) {
      newErrors.position = 'El cargo es requerido';
    }

    // Validaciones solo para modo creación
    if (!isEditMode) {
      if (!formData.password.trim()) {
        newErrors.password = 'La contraseña es requerida';
      } else if (formData.password.length < 6) {
        newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
      }

      if (!formData.confirmPassword.trim()) {
        newErrors.confirmPassword = 'Debe confirmar la contraseña';
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Las contraseñas no coinciden';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSave({ ...formData, id: user?.id });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div 
          className="flex items-center justify-between p-6 border-b"
          style={{ borderColor: colors.border.light }}
        >
          <h2 
            className="text-xl font-bold"
            style={{ color: colors.primary.red }}
          >
            {isEditMode ? 'Editar Usuario' : 'Crear Nuevo Usuario'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100 transition-colors"
            style={{ color: colors.text.secondary }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Nombre de Usuario */}
            <div>
              <InputField
                id="username"
                name="username"
                type="text"
                label="Nombre de Usuario"
                placeholder="Ingrese el nombre de usuario"
                value={formData.username}
                onChange={handleChange}
                error={errors.username}
                required
              />
            </div>

            {/* Nombre Completo */}
            <div>
              <InputField
                id="fullName"
                name="fullName"
                type="text"
                label="Nombre Completo"
                placeholder="Ingrese el nombre completo"
                value={formData.fullName}
                onChange={handleChange}
                error={errors.fullName}
                required
              />
            </div>

            {/* Email */}
            <div>
              <InputField
                id="email"
                name="email"
                type="email"
                label="Email"
                placeholder="correo@ejemplo.com"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                required
              />
            </div>

            {/* Cargo - Lista desplegable */}
            <div>
              <label 
                htmlFor="position" 
                className="block text-sm font-medium mb-2"
                style={{ color: colors.text.primary }}
              >
                Cargo <span className="text-red-500">*</span>
              </label>
              <select
                id="position"
                name="position"
                value={formData.position}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all"
                style={{ 
                  borderColor: errors.position ? colors.state.error : colors.border.medium,
                  color: colors.text.primary
                }}
                required
              >
                <option value="">Seleccione un cargo</option>
                <option value="Médico Internista">Médico Internista</option>
                <option value="Médico General">Médico General</option>
                <option value="Técnico de Laboratorio">Técnico de Laboratorio</option>
                <option value="Tecnólogo en Laboratorio">Tecnólogo en Laboratorio</option>
                <option value="Auxiliar de Enfermería">Auxiliar de Enfermería</option>
                <option value="Bacteriólogo">Bacteriólogo</option>
                <option value="Otro">Otro</option>
              </select>
              {errors.position && (
                <p className="text-sm text-red-600 mt-1" role="alert">
                  {errors.position}
                </p>
              )}
            </div>

            {/* Tarjeta Profesional */}
            <div>
              <InputField
                id="professionalCard"
                name="professionalCard"
                type="text"
                label="Tarjeta Profesional"
                placeholder="Número de tarjeta profesional"
                value={formData.professionalCard}
                onChange={handleChange}
                error={errors.professionalCard}
              />
            </div>

            {/* Rol - Lista desplegable */}
            <div>
              <label 
                htmlFor="role" 
                className="block text-sm font-medium mb-2"
                style={{ color: colors.text.primary }}
              >
                Rol <span className="text-red-500">*</span>
              </label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all"
                style={{ 
                  borderColor: colors.border.medium,
                  color: colors.text.primary
                }}
              >
                <option value="Estándar">Estándar</option>
                <option value="Administrador">Administrador</option>
              </select>
            </div>

            {/* Estado - Solo en modo edición */}
            {isEditMode && (
              <div>
                <label 
                  htmlFor="status" 
                  className="block text-sm font-medium mb-2"
                  style={{ color: colors.text.primary }}
                >
                  Estado
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all"
                  style={{ 
                    borderColor: colors.border.medium,
                    color: colors.text.primary
                  }}
                >
                  <option value="Activo">Activo</option>
                  <option value="Inactivo">Inactivo</option>
                </select>
              </div>
            )}

            {/* Fecha de Unión - Solo en modo creación */}
            {!isEditMode && (
              <div>
                <label 
                  htmlFor="joinDate" 
                  className="block text-sm font-medium mb-2"
                  style={{ color: colors.text.primary }}
                >
                  Fecha de Creación
                </label>
                <input
                  id="joinDate"
                  name="joinDate"
                  type="text"
                  value={formData.joinDate}
                  disabled
                  className="w-full px-4 py-2 border rounded-lg bg-gray-100 cursor-not-allowed"
                  style={{ 
                    borderColor: colors.border.medium,
                    color: colors.text.secondary
                  }}
                />
              </div>
            )}

            {/* Contraseña - Solo en modo creación */}
            {!isEditMode && (
              <>
                <div>
                  <InputField
                    id="password"
                    name="password"
                    type="password"
                    label="Contraseña"
                    placeholder="Ingrese una contraseña"
                    value={formData.password}
                    onChange={handleChange}
                    error={errors.password}
                    required
                  />
                </div>

                <div>
                  <InputField
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    label="Confirmar Contraseña"
                    placeholder="Confirme la contraseña"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    error={errors.confirmPassword}
                    required
                  />
                </div>
              </>
            )}
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 mt-8">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
            >
              {isEditMode ? 'Guardar Cambios' : 'Crear Usuario'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserFormModal;
