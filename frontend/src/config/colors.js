/**
 * Sistema centralizado de colores para INMUNO-AI
 * Este archivo contiene toda la paleta de colores usada en la aplicación
 * para mantener consistencia visual en toda la interfaz
 */

export const colors = {
  // Colores principales de INMUNO-AI
  primary: {
    red: '#9A262B',
    redHover: '#7A1E23',
    redDark: '#6B1B1F',
    redLight: '#B23A3F',
  },
  
  // Colores de texto
  text: {
    primary: '#686868',
    secondary: '#A6A6A6',
    light: '#BBBBBB',
    dark: '#333333',
    white: '#FFFFFF',
  },
  
  // Colores de fondo
  background: {
    white: '#FFFFFF',
    lightGray: '#F8F9FA',
    gray: '#F5F5F5',
    darkGray: '#E5E5E5',
  },
  
  // Colores de bordes
  border: {
    light: '#E0E0E0',
    medium: '#CCCCCC',
    dark: '#999999',
    focus: '#9A262B',
  },
  
  // Estados
  state: {
    success: '#28A745',
    warning: '#FFC107',
    error: '#DC3545',
    info: '#17A2B8',
  },

  // Colores pastel sólidos para notificaciones y badges de resultados
  notifications: {
    success: {
      background: '#D4F4DD',
      text: '#0F5132',
      border: '#9DD6A8'
    },
    error: {
      background: '#F8D7DA',
      text: '#842029',
      border: '#F1AAB5'
    },
    warning: {
      background: '#FFF3CD',
      text: '#664D03',
      border: '#FFE69C'
    },
    info: {
      background: '#D1ECF1',
      text: '#055160',
      border: '#97D3DF'
    }
  },

  // Colores para badges de resultados (POSITIVO, NEGATIVO)
  results: {
    positive: {
      high: { // >90%
        background: '#D4F4DD',
        text: '#0F5132',
        border: '#9DD6A8'
      },
      medium: { // 80-90%
        background: '#FFF3CD',
        text: '#664D03',
        border: '#FFE69C'
      },
      low: { // <80%
        background: '#FCE4EC',
        text: '#7B1FA2',
        border: '#F8BBD9'
      }
    },
    negative: {
      high: { // >85%
        background: '#F8D7DA',
        text: '#842029',
        border: '#F1AAB5'
      },
      medium: { // 75-85%
        background: '#FFE4E1',
        text: '#8B0000',
        border: '#FFB3BA'
      },
      low: { // <75%
        background: '#E8F5E8',
        text: '#2E7D32',
        border: '#C8E6C9'
      }
    }
  },
  
  // Transparencias
  overlay: {
    light: 'rgba(154, 38, 43, 0.1)',
    medium: 'rgba(154, 38, 43, 0.3)',
    dark: 'rgba(154, 38, 43, 0.5)',
  },
  
  // Colores específicos para dropzone
  dropzone: {
    borderDefault: '#CCCCCC',
    borderHover: '#9A262B',
    backgroundHover: 'rgba(154, 38, 43, 0.05)',
  }
};

/**
 * Clases CSS personalizadas para usar con Tailwind
 */
export const customClasses = {
  // Inputs con estilo INMUNO-AI
  input: 'w-full px-5 border border-gray-300 border-l-4 border-l-inmuno-red rounded bg-gray-50 text-base font-sans transition-all duration-300 ease-in-out focus:outline-none focus:border-inmuno-red focus:shadow-lg focus:shadow-inmuno-red/10 focus:bg-white hover:bg-white hover:border-inmuno-red',
  
  // Botones principales
  button: {
    primary: 'py-2 px-8 border-0 rounded-md text-base font-semibold cursor-pointer transition-all duration-300 ease-in-out capitalize tracking-wider bg-inmuno-red text-white hover:bg-inmuno-red-hover hover:-translate-y-0.5 hover:shadow-lg hover:shadow-inmuno-red/30',
    secondary: 'py-2 px-8 border border-inmuno-red rounded-md text-base font-semibold cursor-pointer transition-all duration-300 ease-in-out capitalize tracking-wider bg-white text-inmuno-red hover:bg-inmuno-red hover:text-white',
  },
  
  // Contenedores
  container: {
    main: 'flex h-screen md:flex-row flex-col',
    form: 'flex-1 bg-white p-8 md:p-8 p-6 flex flex-col justify-center relative md:h-auto h-3/4',
    brand: 'flex-1 bg-inmuno-red flex flex-col justify-center items-center p-8 md:p-8 p-4 relative md:h-auto h-1/4',
  }
};

export default colors;
