import React, { useState, useRef } from 'react';
import { colors } from '../../config/colors';
import { Icon } from '../Icons/icons';

/**
 * Componente Dropzone reutilizable para carga de archivos
 * Soporta drag & drop y selección manual de archivos
 */
const Dropzone = ({
  onFilesSelect,
  acceptedFiles = "image/*",
  multiple = true,
  className = ""
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onFilesSelect(files);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      onFilesSelect(files);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

    return (
    <div
        className={`border-2 border-dashed rounded-lg p-10 text-center transition-all duration-300 ease-in-out cursor-pointer ${
        isDragOver 
            ? '' 
            : ''
        } ${className}`}
        style={{
          borderColor: isDragOver ? colors.dropzone.borderHover : colors.dropzone.borderDefault,
          backgroundColor: isDragOver ? colors.dropzone.backgroundHover : 'transparent',
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleButtonClick}
        onMouseEnter={(e) => {
          if (!isDragOver) {
            e.currentTarget.style.borderColor = colors.dropzone.borderHover;
            e.currentTarget.style.backgroundColor = colors.dropzone.backgroundHover;
          }
        }}
        onMouseLeave={(e) => {
          if (!isDragOver) {
            e.currentTarget.style.borderColor = colors.dropzone.borderDefault;
            e.currentTarget.style.backgroundColor = 'transparent';
          }
        }}
    >
      {/* Upload Icon usando el sistema centralizado */}
      <Icon 
        name="upload" 
        size="xxl" 
        className="mx-auto text-gray-400 mb-4"
        color="#9CA3AF"
      />
      
      <p className="text-gray-600 mb-2">Arrastre y suelte las imágenes aquí</p>
      <p className="text-gray-500 text-sm mb-4">o</p>
      
      <label
        className="inline-block py-2 px-6 rounded-md cursor-pointer text-white transition-colors"
        style={{
          backgroundColor: colors.primary.red,
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = colors.primary.redHover;
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = colors.primary.red;
        }}
      >
        Seleccionar archivos
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          multiple={multiple}
          accept={acceptedFiles}
          onChange={handleFileSelect}
        />
      </label>
    </div>
  );
};

export default Dropzone;
