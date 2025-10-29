import React from 'react';
import { colors } from '../../config/colors';
import ModalInput from '../ui/ModalInput';
import ModalSelect from '../ui/ModalSelect';
import Button from '../ui/Button';
import useFormulario from '../../hooks/useForm';
import useNotificaciones from '../../hooks/useNotificaciones';
import patientsService from '../../services/api/patientsService';
import {
  validadoresCrearPaciente,
  DOCUMENT_TYPES,
  GENDERS,
  PHONE_PREFIXES,
} from '../../services/utils/patientValidators';
import { User, CreditCard, Calendar, Phone, Mail, Search, FileText } from 'lucide-react';

/**
 * Formulario de registro de pacientes
 * Diseño consistente con los modales pero como formulario standalone
 */
const PatientRegistrationForm = ({ onSuccess, onPatientCreated }) => {
  const { mostrarExito, mostrarError, mostrarInfo } = useNotificaciones();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [searchAttempted, setSearchAttempted] = React.useState(false);

  const valoresIniciales = {
    fullName: '',
    documentType: '',
    documentNumber: '',
    gender: '',
    birthDate: '',
    phonePrefix: '+57',
    phoneNumber: '',
    email: '',
  };

  const { valores, errores, onChange, esValido, reset, setErrores } = 
    useFormulario(valoresIniciales, validadoresCrearPaciente);

  /**
   * Buscar paciente existente por documento
   */
  const handleSearchPatient = async () => {
    // Validar campos necesarios para buscar
    if (!valores.documentType || !valores.documentNumber) {
      mostrarError('Debe ingresar tipo y número de documento para buscar', {
        titulo: 'Campos requeridos'
      });
      return;
    }

    setSearchAttempted(true);
    
    try {
      const paciente = await patientsService.getPatientByDocument(
        valores.documentType,
        valores.documentNumber
      );
      
      if (paciente) {
        // Solo notificar al componente padre sin mostrar notificación aquí
        // El componente padre mostrará "Paciente registrado. Ahora puede cargar las imágenes..."
        if (onPatientCreated) {
          onPatientCreated(paciente);
        }
      }
    } catch (error) {
      if (error.response?.status === 404) {
        mostrarError('Por favor, complete el formulario para registrarlo.', {
          titulo: 'Paciente no encontrado'
        });
      } else {
        mostrarError('Error al buscar el paciente', {
          titulo: 'Error de Búsqueda'
        });
      }
    }
  };

  /**
   * Registrar nuevo paciente
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!esValido()) {
      mostrarError('Por favor, corrija los errores en el formulario', {
        titulo: 'Errores en el Formulario'
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Preparar datos para enviar
      const patientData = {
        ...valores,
        // Asegurar formato correcto de fecha (YYYY-MM-DD)
        birthDate: valores.birthDate || undefined,
        // Asegurar que email sea undefined si está vacío
        email: valores.email?.trim() || undefined,
      };

      const pacienteCreado = await patientsService.createPatient(patientData);

      mostrarExito('Paciente registrado exitosamente', {
        titulo: 'Registro Exitoso'
      });

      // Limpiar formulario
      reset();
      setSearchAttempted(false);

      // Notificar al componente padre
      if (onSuccess) {
        onSuccess();
      }
      
      if (onPatientCreated) {
        onPatientCreated(pacienteCreado);
      }
    } catch (error) {
      console.error('Error al crear paciente:', error);
      
      if (error.response?.status === 409) {
        mostrarError('Ya existe un paciente con este documento', {
          titulo: 'Paciente Duplicado'
        });
      } else if (error.response?.data?.message) {
        mostrarError(error.response.data.message, {
          titulo: 'Error al Registrar'
        });
      } else {
        mostrarError('Error al registrar el paciente. Intente nuevamente.', {
          titulo: 'Error de Registro'
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Limpiar formulario
   */
  const handleClear = () => {
    reset();
    setSearchAttempted(false);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center mb-2">
          <User 
            size={24} 
            style={{ color: colors.primary.red }}
            className="mr-2"
          />
          <h2 
            className="text-xl font-semibold"
            style={{ color: colors.primary.red }}
          >
            Registro de Paciente
          </h2>
        </div>
        <p className="text-gray-600 text-sm">
          Complete la información del paciente para continuar con el análisis
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Sección: Identificación */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center">
            <CreditCard size={18} className="mr-2" style={{ color: colors.primary.red }} />
            Identificación
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ModalSelect
              icon={FileText}
              label="Tipo de Documento"
              name="documentType"
              options={DOCUMENT_TYPES}
              placeholder="Seleccione tipo"
              value={valores.documentType}
              onChange={onChange}
              error={errores.documentType}
              required
            />
            
            <ModalInput
              icon={CreditCard}
              label="Número de Documento"
              name="documentNumber"
              type="text"
              placeholder="Ingrese número"
              value={valores.documentNumber}
              onChange={onChange}
              error={errores.documentNumber}
              required
            />
            
            <div className="flex items-end">
              <Button
                type="button"
                variant="secondary"
                onClick={handleSearchPatient}
                disabled={!valores.documentType || !valores.documentNumber}
                className="w-full"
              >
                <Search size={18} className="mr-2" />
                Buscar Paciente
              </Button>
            </div>
          </div>
        </div>

        {/* Sección: Información Personal */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center">
            <User size={18} className="mr-2" style={{ color: colors.primary.red }} />
            Información Personal
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ModalInput
              icon={User}
              label="Nombre Completo"
              name="fullName"
              type="text"
              placeholder="Ingrese nombre completo"
              value={valores.fullName}
              onChange={onChange}
              error={errores.fullName}
              required
            />
            
            <ModalSelect
              icon={User}
              label="Género"
              name="gender"
              options={GENDERS}
              placeholder="Seleccione género"
              value={valores.gender}
              onChange={onChange}
              error={errores.gender}
              required
            />
            
            <ModalInput
              icon={Calendar}
              label="Fecha de Nacimiento"
              name="birthDate"
              type="date"
              value={valores.birthDate}
              onChange={onChange}
              error={errores.birthDate}
              required
            />
          </div>
        </div>

        {/* Sección: Contacto */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center">
            <Phone size={18} className="mr-2" style={{ color: colors.primary.red }} />
            Información de Contacto
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ModalSelect
              icon={Phone}
              label="Prefijo"
              name="phonePrefix"
              options={PHONE_PREFIXES}
              value={valores.phonePrefix}
              onChange={onChange}
              error={errores.phonePrefix}
              required
            />
            
            <ModalInput
              icon={Phone}
              label="Número de Teléfono"
              name="phoneNumber"
              type="tel"
              placeholder="Ingrese teléfono"
              value={valores.phoneNumber}
              onChange={onChange}
              error={errores.phoneNumber}
              required
              className="md:col-span-1"
            />
            
            <ModalInput
              icon={Mail}
              label="Correo Electrónico"
              name="email"
              type="email"
              placeholder="correo@ejemplo.com (opcional)"
              value={valores.email}
              onChange={onChange}
              error={errores.email}
            />
          </div>
        </div>

        {/* Botones de acción */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClear}
            disabled={isSubmitting}
          >
            Limpiar
          </Button>
          
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Registrando...' : 'Registrar Paciente'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PatientRegistrationForm;
