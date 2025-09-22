import React, { useState } from 'react';
import { colors } from '../../config/colors';
import Button from '../ui/Button';
import InputField from '../ui/InputField';

/**
 * Componente para búsqueda de pacientes en reportes
 * Replica la funcionalidad del template HTML original
 */
const PatientSearchForm = ({ onSearch, isLoading = false }) => {
  const [searchData, setSearchData] = useState({
    patientName: '',
    patientDocument: ''
  });

  const handleInputChange = (field, value) => {
    setSearchData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validar que al menos un campo tenga datos
    if (!searchData.patientName.trim() && !searchData.patientDocument.trim()) {
      return;
    }

    // Ejecutar búsqueda
    onSearch(searchData);
  };

  const handleClear = () => {
    setSearchData({
      patientName: '',
      patientDocument: ''
    });
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8">
      <div className="mb-6">
        <h2 
          className="text-xl font-semibold mb-2"
          style={{ color: colors.primary.red }}
        >
          Búsqueda de paciente
        </h2>
        <p className="text-gray-600 text-sm">
          Ingrese el nombre o documento del paciente
        </p>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[250px]">
            <label 
              htmlFor="patient-name" 
              className="block text-sm text-gray-600 mb-1"
            >
              Nombre del paciente
            </label>
            <input
              type="text"
              id="patient-name"
              value={searchData.patientName}
              onChange={(e) => handleInputChange('patientName', e.target.value)}
              className="w-full border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:border-transparent"
              style={{ 
                focusRingColor: colors.primary.red,
                '--tw-ring-color': colors.primary.red 
              }}
              placeholder="Ej: Juan Pérez"
              disabled={isLoading}
            />
          </div>
          
          <div className="flex-1 min-w-[250px]">
            <label 
              htmlFor="patient-document" 
              className="block text-sm text-gray-600 mb-1"
            >
              Documento de identidad
            </label>
            <input
              type="text"
              id="patient-document"
              value={searchData.patientDocument}
              onChange={(e) => handleInputChange('patientDocument', e.target.value)}
              className="w-full border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:border-transparent"
              style={{ 
                focusRingColor: colors.primary.red,
                '--tw-ring-color': colors.primary.red 
              }}
              placeholder="Ej: 1098765432"
              disabled={isLoading}
            />
          </div>
          
          <div className="flex items-end gap-2 min-w-[200px]">
            <Button
              type="submit"
              variant="primary"
              disabled={isLoading || (!searchData.patientName.trim() && !searchData.patientDocument.trim())}
              loading={isLoading}
              className="py-2 px-6 whitespace-nowrap"
            >
              Buscar
            </Button>
            
            {(searchData.patientName.trim() || searchData.patientDocument.trim()) && (
              <Button
                type="button"
                variant="secondary"
                onClick={handleClear}
                disabled={isLoading}
                className="py-2 px-4 whitespace-nowrap"
              >
                Limpiar
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default PatientSearchForm;