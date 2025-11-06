import React, { useState, useEffect } from 'react';
import { colors } from '../../config/colors';
import Button from './Button';
import ModalBase from './ModalBase';
import ModalSelect from './ModalSelect';
import LoadingSpinner from './LoadingSpinner';
import Badge from './Badge';
import InteractiveImageCanvas from './InteractiveImageCanvas';
import filesService from '../../services/api/filesService';
import { getConfidenceBadgeType, formatConfidenceText } from '../../config/confidenceConfig';
import { Images, ChevronDown, ChevronUp } from 'lucide-react';

/**
 * Modal para comparar una imagen analizada con imágenes de referencia base
 * Permite seleccionar clase e imagen específica para comparación visual
 */
const CompareImageModal = ({ isOpen, onClose, selectedImage }) => {
  const [baseImages, setBaseImages] = useState({});
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedReferenceImage, setSelectedReferenceImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSelectorsVisible, setIsSelectorsVisible] = useState(true);

  // Cargar las imágenes base disponibles cuando se abre el modal
  useEffect(() => {
    if (isOpen) {
      loadBaseImages();
    }
  }, [isOpen]);

  /**
   * Carga las clases disponibles y sus imágenes base
   */
  const loadBaseImages = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Obtener las clases disponibles
      const classes = await filesService.getBaseImageClasses();
      const imagesData = {};

      // Cargar imágenes de cada clase
      for (const className of classes) {
        try {
          const images = await filesService.getBaseImagesByClass(className);
          if (images && images.length > 0) {
            imagesData[className] = images;
          }
        } catch (error) {
          console.error(`Error cargando imágenes de ${className}:`, error);
        }
      }

      setBaseImages(imagesData);
      
      // Seleccionar la primera clase e imagen disponibles
      const firstClass = Object.keys(imagesData)[0];
      if (firstClass && imagesData[firstClass].length > 0) {
        setSelectedClass(firstClass);
        setSelectedReferenceImage(imagesData[firstClass][0].url);
      }
    } catch (error) {
      console.error('Error cargando imágenes base:', error);
      setError('No se pudieron cargar las imágenes de referencia');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Maneja el cambio de clase seleccionada
   */
  const handleClassChange = (e) => {
    const newClass = e.target.value;
    setSelectedClass(newClass);
    // Seleccionar la primera imagen de la nueva clase
    if (baseImages[newClass] && baseImages[newClass].length > 0) {
      setSelectedReferenceImage(baseImages[newClass][0].url);
    }
  };

  /**
   * Maneja el cambio de imagen de referencia seleccionada
   */
  const handleReferenceImageChange = (e) => {
    setSelectedReferenceImage(e.target.value);
  };

  /**
   * Renderiza la información de la imagen analizada
   */
  const renderAnalyzedImage = () => (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-sm border" style={{ borderColor: colors.border.light }}>
      {/* Header con gradiente */}
      <div className="px-4 py-2.5 border-b" style={{
        borderColor: colors.border.light,
        background: 'linear-gradient(to right, #f8fafc, #ffffff)'
      }}>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.primary.red }}></div>
          <h4 className="text-sm font-semibold" style={{ color: colors.text.dark }}>
            Imagen Analizada
          </h4>
        </div>
      </div>

      {/* Canvas interactivo */}
      <div className="flex-1 p-2">
        <InteractiveImageCanvas
          imageUrl={selectedImage?.imageUrl}
          alt={`Imagen analizada: ${selectedImage?.fileName || 'Sin nombre'}`}
          className="h-full"
        />
      </div>

      {/* Footer con nombre de archivo e info */}
      <div className="px-4 py-2.5 border-t flex justify-between items-center bg-gray-50" style={{ borderColor: colors.border.light }}>
        <div className="flex-1 min-w-0 mr-2">
          {selectedImage?.fileName && (
            <p className="text-xs truncate" style={{ color: colors.text.secondary }} title={selectedImage.fileName}>
              {selectedImage.fileName}
            </p>
          )}
          {selectedImage?.formattedPattern && (
            <p className="text-xs font-medium mt-0.5" style={{ color: colors.text.dark }}>
              {selectedImage.formattedPattern}
            </p>
          )}
        </div>
        {selectedImage?.confidence !== undefined && (
          <Badge type={getConfidenceBadgeType(selectedImage.confidence)}>
            {formatConfidenceText(selectedImage.confidence)}
          </Badge>
        )}
      </div>
    </div>
  );

  /**
   * Renderiza los selectores y la imagen de referencia
   */
  const renderReferenceImage = () => {
    const classOptions = Object.keys(baseImages).map(className => ({
      value: className,
      label: className
    }));

    const imageOptions = selectedClass && baseImages[selectedClass]
      ? baseImages[selectedClass].map(image => ({
          value: image.url,
          label: filesService.getImageName(image.filename)
        }))
      : [];

    const currentImageName = selectedReferenceImage && baseImages[selectedClass]?.find(img => img.url === selectedReferenceImage)?.filename
      ? filesService.getImageName(baseImages[selectedClass].find(img => img.url === selectedReferenceImage).filename)
      : '';

    return (
      <div className="flex flex-col h-full bg-white rounded-lg shadow-sm border" style={{ borderColor: colors.border.light }}>
        {/* Header con toggle */}
        <div className="px-4 py-2.5 border-b flex justify-between items-center" style={{
          borderColor: colors.border.light,
          background: 'linear-gradient(to right, #f8fafc, #ffffff)'
        }}>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.state.success }}></div>
            <h4 className="text-sm font-semibold" style={{ color: colors.text.dark }}>
              Imagen de Referencia
            </h4>
          </div>
          <button
            onClick={() => setIsSelectorsVisible(!isSelectorsVisible)}
            className="p-1.5 hover:bg-gray-200 rounded-lg transition-all duration-200"
            style={{
              backgroundColor: isSelectorsVisible ? 'rgba(59, 130, 246, 0.1)' : 'transparent'
            }}
            title={isSelectorsVisible ? 'Ocultar selectores' : 'Mostrar selectores'}
          >
            {isSelectorsVisible ? (
              <ChevronUp size={16} style={{ color: colors.primary.red }} />
            ) : (
              <ChevronDown size={16} style={{ color: colors.text.secondary }} />
            )}
          </button>
        </div>

        {/* Selectores colapsables arriba */}
        {isSelectorsVisible && (
          <div className="px-4 py-2.5 border-b bg-gray-50" style={{ borderColor: colors.border.light }}>
            <div className="grid grid-cols-2 gap-3">
              <ModalSelect
                label="Clase"
                value={selectedClass}
                onChange={handleClassChange}
                options={classOptions}
                placeholder="Seleccione clase"
              />

              {selectedClass && imageOptions.length > 0 && (
                <ModalSelect
                  label="Imagen"
                  value={selectedReferenceImage}
                  onChange={handleReferenceImageChange}
                  options={imageOptions}
                  placeholder="Seleccione imagen"
                />
              )}
            </div>
          </div>
        )}

        {/* Canvas interactivo */}
        {selectedReferenceImage ? (
          <div className="flex-1 p-2">
            <InteractiveImageCanvas
              imageUrl={selectedReferenceImage}
              alt={`Imagen de referencia: ${currentImageName}`}
              className="h-full"
            />
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center">
              <Images size={48} style={{ color: colors.text.light }} className="mx-auto mb-3" />
              <p style={{ color: colors.text.secondary }}>
                Seleccione una clase e imagen de referencia
              </p>
            </div>
          </div>
        )}

        {/* Footer con nombre de archivo */}
        {selectedReferenceImage && (
          <div className="px-4 py-2.5 border-t bg-gray-50" style={{ borderColor: colors.border.light }}>
            <div className="flex justify-between items-center">
              <div className="flex-1 min-w-0 mr-2">
                <p className="text-xs truncate" style={{ color: colors.text.secondary }} title={currentImageName}>
                  {currentImageName}
                </p>
                {selectedClass && (
                  <p className="text-xs font-medium mt-0.5" style={{ color: colors.text.dark }}>
                    Clase: {selectedClass}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <ModalBase
      isOpen={isOpen}
      onClose={onClose}
      title="Comparar Imágenes"
      subtitle="Mantenga Ctrl + rueda del mouse para zoom, arrastrar para mover"
      icon={Images}
      maxWidth="max-w-7xl"
      footer={
        <div className="flex justify-end w-full px-2">
          <Button
            variant="primary"
            onClick={onClose}
          >
            Cerrar
          </Button>
        </div>
      }
    >
      <div className="px-6 py-5" style={{ backgroundColor: '#f9fafb' }}>
        {loading ? (
          <div className="flex flex-col items-center justify-center space-y-4 bg-white rounded-lg shadow-sm p-12 border" style={{
            height: '600px',
            borderColor: colors.border.light
          }}>
            <LoadingSpinner size="lg" type="circle" color="primary" />
            <p className="font-medium" style={{ color: colors.text.dark }}>
              Cargando imágenes de referencia...
            </p>
            <p className="text-sm" style={{ color: colors.text.secondary }}>
              Por favor espere un momento
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center space-y-4 bg-white rounded-lg shadow-sm p-12 border" style={{
            height: '600px',
            borderColor: colors.border.light
          }}>
            <div className="w-16 h-16 rounded-full flex items-center justify-center bg-red-100 mb-2">
              <Images size={32} className="text-red-600" />
            </div>
            <p className="text-red-600 font-medium text-lg">{error}</p>
            <p className="text-sm" style={{ color: colors.text.secondary }}>
              Hubo un problema al cargar las imágenes
            </p>
            <Button
              variant="primary"
              onClick={loadBaseImages}
            >
              Reintentar
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5" style={{ height: '600px' }}>
            {renderAnalyzedImage()}
            {renderReferenceImage()}
          </div>
        )}
      </div>
    </ModalBase>
  );
};

export default CompareImageModal;
