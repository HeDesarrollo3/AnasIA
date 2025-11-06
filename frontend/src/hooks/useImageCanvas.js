import { useState, useRef, useCallback, useEffect } from 'react';
import axios from '../config/axios';

/**
 * Hook personalizado para manejar la interacción de un canvas de imagen
 * Soporta zoom (rueda del mouse) y pan (arrastrar con mouse)
 * Soporta imágenes que requieren autenticación JWT
 *
 * @param {Object} options - Opciones de configuración
 * @param {number} options.minZoom - Zoom mínimo permitido (default: 0.5)
 * @param {number} options.maxZoom - Zoom máximo permitido (default: 5)
 * @param {number} options.zoomStep - Incremento de zoom por scroll (default: 0.1)
 * @returns {Object} Estado y funciones para controlar el canvas
 */
const useImageCanvas = ({
  minZoom = 0.5,
  maxZoom = 5,
  zoomStep = 0.1
} = {}) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const objectURLRef = useRef(null); // Para limpiar URLs creadas
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Estado de transformación
  const [transform, setTransform] = useState({
    scale: 1,
    translateX: 0,
    translateY: 0
  });
  
  // Ref para mantener transform actualizado sin causar re-renders en drawImage
  const transformRef = useRef(transform);
  
  // Sincronizar ref con estado
  useEffect(() => {
    transformRef.current = transform;
  }, [transform]);
  
  // Estado de arrastre
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  /**
   * Dibuja la imagen en el canvas con las transformaciones aplicadas
   */
  const drawImage = useCallback(() => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    
    if (!canvas || !image || !image.complete) return;
    
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    const currentTransform = transformRef.current;
    
    // Limpiar canvas
    ctx.clearRect(0, 0, width, height);
    
    // Guardar estado
    ctx.save();
    
    // Aplicar transformaciones
    ctx.translate(currentTransform.translateX + width / 2, currentTransform.translateY + height / 2);
    ctx.scale(currentTransform.scale, currentTransform.scale);
    
    // Calcular dimensiones para mantener aspect ratio
    const imgAspect = image.width / image.height;
    const canvasAspect = width / height;
    
    let drawWidth, drawHeight;
    if (imgAspect > canvasAspect) {
      drawWidth = width / currentTransform.scale;
      drawHeight = drawWidth / imgAspect;
    } else {
      drawHeight = height / currentTransform.scale;
      drawWidth = drawHeight * imgAspect;
    }
    
    // Dibujar imagen centrada
    ctx.drawImage(
      image,
      -drawWidth / 2,
      -drawHeight / 2,
      drawWidth,
      drawHeight
    );
    
    // Restaurar estado
    ctx.restore();
  }, []);

  /**
   * Carga una imagen desde una URL
   * Si la URL requiere autenticación (API), usa axios para obtener el blob
   * Si no, carga directamente con new Image()
   */
  const loadImage = useCallback(async (imageUrl) => {
    if (!imageUrl) {
      setError('No se proporcionó URL de imagen');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    // Limpiar ObjectURL anterior si existe
    if (objectURLRef.current) {
      URL.revokeObjectURL(objectURLRef.current);
      objectURLRef.current = null;
    }

    try {
      const img = new Image();

      // Determinar si la URL requiere autenticación (si viene del API)
      const API_BASE = process.env.REACT_APP_API_BASE_URL;
      const requiresAuth = imageUrl.startsWith(API_BASE);

      if (requiresAuth) {
        // Obtener imagen con autenticación usando axios
        const response = await axios.get(imageUrl, {
          responseType: 'blob'
        });

        // Crear ObjectURL del blob
        const objectURL = URL.createObjectURL(response.data);
        objectURLRef.current = objectURL;

        img.onload = () => {
          imageRef.current = img;
          setIsLoading(false);
          requestAnimationFrame(() => {
            drawImage();
          });
        };

        img.onerror = (e) => {
          console.error('Error cargando imagen desde blob:', imageUrl, e);
          setError('Error al cargar la imagen');
          setIsLoading(false);
        };

        img.src = objectURL;
      } else {
        // Cargar imagen directamente (sin autenticación)
        img.onload = () => {
          imageRef.current = img;
          setIsLoading(false);
          requestAnimationFrame(() => {
            drawImage();
          });
        };

        img.onerror = (e) => {
          console.error('Error cargando imagen:', imageUrl, e);
          setError('Error al cargar la imagen');
          setIsLoading(false);
        };

        img.src = imageUrl;
      }
    } catch (error) {
      console.error('Error al obtener la imagen:', error);
      setError('Error al cargar la imagen');
      setIsLoading(false);
    }
  }, [drawImage]);

  /**
   * Resetea las transformaciones a su estado inicial
   */
  const resetTransform = useCallback(() => {
    setTransform({
      scale: 1,
      translateX: 0,
      translateY: 0
    });
  }, []);

  /**
   * Maneja el zoom con la rueda del mouse (requiere Ctrl presionado)
   */
  const handleWheel = useCallback((e) => {
    // Solo hacer zoom si Ctrl está presionado
    if (!e.ctrlKey) return;

    e.preventDefault();

    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      const rect = canvas.getBoundingClientRect();

      // Obtener posición del mouse relativa al canvas
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      // Validar posición del mouse
      if (mouseX < 0 || mouseX > rect.width || mouseY < 0 || mouseY > rect.height) {
        return;
      }

      const currentTransform = transformRef.current;

      // Punto del mundo antes del zoom
      const worldX = (mouseX - currentTransform.translateX) / currentTransform.scale;
      const worldY = (mouseY - currentTransform.translateY) / currentTransform.scale;

      // Aplicar zoom
      const zoomFactor = e.deltaY > 0 ? 0.85 : 1.15;
      const newScale = Math.min(Math.max(currentTransform.scale * zoomFactor, minZoom), maxZoom);

      // Solo aplicar si hay cambio significativo
      if (Math.abs(newScale - currentTransform.scale) < 0.001) return;

      // Calcular nueva posición para mantener el punto del mouse fijo
      const newTranslateX = mouseX - worldX * newScale;
      const newTranslateY = mouseY - worldY * newScale;

      // Validar que los valores son finitos
      if (!isFinite(newScale) || !isFinite(newTranslateX) || !isFinite(newTranslateY)) {
        console.warn('Valores de transformación inválidos detectados');
        return;
      }

      setTransform({
        scale: newScale,
        translateX: newTranslateX,
        translateY: newTranslateY
      });
    } catch (error) {
      console.error('Error en handleWheel:', error);
    }
  }, [minZoom, maxZoom]);

  /**
   * Inicia el arrastre
   */
  const handleMouseDown = useCallback((e) => {
    const currentTransform = transformRef.current;
    isDragging.current = true;
    dragStart.current = {
      x: e.clientX - currentTransform.translateX,
      y: e.clientY - currentTransform.translateY
    };
    
    if (containerRef.current) {
      containerRef.current.style.cursor = 'grabbing';
    }
  }, []);

  /**
   * Maneja el movimiento durante el arrastre
   */
  const handleMouseMove = useCallback((e) => {
    if (!isDragging.current) return;
    
    const newTranslateX = e.clientX - dragStart.current.x;
    const newTranslateY = e.clientY - dragStart.current.y;
    
    setTransform(prev => ({
      ...prev,
      translateX: newTranslateX,
      translateY: newTranslateY
    }));
  }, []);

  /**
   * Finaliza el arrastre
   */
  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
    
    if (containerRef.current) {
      containerRef.current.style.cursor = 'grab';
    }
  }, []);

  /**
   * Ajusta el canvas al tamaño del contenedor
   */
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    
    if (!canvas || !container) return;
    
    const rect = container.getBoundingClientRect();
    
    // Solo redimensionar si hay un cambio significativo
    if (Math.abs(canvas.width - rect.width) > 1 || Math.abs(canvas.height - rect.height) > 1) {
      canvas.width = rect.width;
      canvas.height = rect.height;
      drawImage();
    }
  }, [drawImage]);

  // Redibujar cuando cambie la transformación
  useEffect(() => {
    drawImage();
  }, [transform, drawImage]);

  // Inicializar canvas al montar
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    
    if (canvas && container) {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    }
  }, []);

  // Event listeners
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      canvas.removeEventListener('wheel', handleWheel);
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleWheel, handleMouseDown, handleMouseMove, handleMouseUp]);

  // Resize observer con debounce para evitar errores
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let timeoutId;
    const resizeObserver = new ResizeObserver(() => {
      // Debounce para evitar el error de "loop completed with undelivered notifications"
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        resizeCanvas();
      }, 100);
    });

    resizeObserver.observe(container);

    return () => {
      clearTimeout(timeoutId);
      resizeObserver.disconnect();
    };
  }, [resizeCanvas]);

  // Limpiar ObjectURL al desmontar
  useEffect(() => {
    return () => {
      if (objectURLRef.current) {
        URL.revokeObjectURL(objectURLRef.current);
        objectURLRef.current = null;
      }
    };
  }, []);

  /**
   * Aumenta el zoom manteniendo el centro
   */
  const zoomIn = useCallback(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    setTransform(prev => {
      const newScale = Math.min(prev.scale * 1.2, maxZoom);

      // Calcular nueva posición para mantener el centro fijo
      const worldX = (centerX - prev.translateX) / prev.scale;
      const worldY = (centerY - prev.translateY) / prev.scale;

      const newTranslateX = centerX - worldX * newScale;
      const newTranslateY = centerY - worldY * newScale;

      return {
        scale: newScale,
        translateX: newTranslateX,
        translateY: newTranslateY
      };
    });
  }, [maxZoom]);

  /**
   * Disminuye el zoom manteniendo el centro
   */
  const zoomOut = useCallback(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    setTransform(prev => {
      const newScale = Math.max(prev.scale * 0.8, minZoom);

      // Calcular nueva posición para mantener el centro fijo
      const worldX = (centerX - prev.translateX) / prev.scale;
      const worldY = (centerY - prev.translateY) / prev.scale;

      const newTranslateX = centerX - worldX * newScale;
      const newTranslateY = centerY - worldY * newScale;

      return {
        scale: newScale,
        translateX: newTranslateX,
        translateY: newTranslateY
      };
    });
  }, [minZoom]);

  return {
    canvasRef,
    containerRef,
    transform,
    isLoading,
    error,
    loadImage,
    resetTransform,
    zoomIn,
    zoomOut
  };
};

export default useImageCanvas;
