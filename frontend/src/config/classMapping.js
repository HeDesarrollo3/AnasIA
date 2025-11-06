/**
 * Mapeo jerárquico de clases ICAP para clasificación de ANAs
 * Basado en class_mapping.py del backend
 * 
 * Estructura: General → Competente → Experto
 */

/**
 * Niveles de clasificación jerárquica
 */
export const ClassificationLevel = {
  GENERAL: 'general',
  COMPETENTE: 'competente',
  EXPERTO: 'experto'
};

/**
 * Mapeo de clases a códigos AC y nombres completos
 */
export const ACMapping = {
  // ========== NIVEL GENERAL ==========
  GENERAL: {
    'NEGATIVO': {
      acCode: 'AC-0',
      name: 'Negativo',
      hasCompetent: false,
      hasExpert: false
    },
    'NUCLEAR': {
      acCode: 'AC-1 to AC-14, AC-29',
      name: 'Nuclear',
      hasCompetent: true,
      hasExpert: false
    },
    'CITOPLASMATICO': {
      acCode: 'AC-15 to AC-23',
      name: 'Citoplasmatico',
      hasCompetent: true,
      hasExpert: false
    },
    'MITOTICO': {
      acCode: 'AC-24 to AC-28',
      name: 'Mitotico',
      hasCompetent: false,
      hasExpert: true
    }
  },

  // ========== NIVEL COMPETENTE - NUCLEAR ==========
  NUCLEAR_COMPETENTE: {
    'NUCLEAR HOMOGENEO': {
      acCode: 'AC-1',
      name: 'Nuclear Homogeneo',
      hasExpert: false
    },
    'NUCLEAR GRANULAR FINO DENSO': {
      acCode: 'AC-2',
      name: 'Nuclear Granular Fino Denso',
      hasExpert: false
    },
    'NUCLEAR CENTROMERO': {
      acCode: 'AC-3',
      name: 'Nuclear Centromero',
      hasExpert: false
    },
    'NUCLEAR GRANULAR': {
      acCode: 'AC-4/AC-5',
      name: 'Nuclear Granular',
      hasExpert: false,
      note: 'No hay modelo experto disponible para esta clase'
    },
    'NUCLEOLAR': {
      acCode: 'AC-8 to AC-10',
      name: 'Nucleolar',
      hasExpert: true
    }
  },

  // ========== NIVEL COMPETENTE - CITOPLASMATICO ==========
  CYTOPLASMIC_COMPETENTE: {
    'CITOPLASMATICO FIBRILAR': {
      acCode: 'AC-15/AC-16/AC-17',
      name: 'Citoplasmatico Fibrilar',
      hasExpert: false,
      note: 'No hay modelo experto disponible para esta clase'
    },
    'CITOPLASMATICO PUNTOS DISCRETOS': {
      acCode: 'AC-18',
      name: 'Citoplasmatico Puntos Discretos',
      hasExpert: false,
      isExpertLevel: true,
      note: 'AC-18 es nivel experto detectado en modelo competente'
    },
    'CITOPLASMATICO GRANULAR': {
      acCode: 'AC-19/AC-20',
      name: 'Citoplasmatico Granular',
      hasExpert: true
    },
    'CITOPLASMATICO RETICULAR': {
      acCode: 'AC-21',
      name: 'Citoplasmatico Reticular AMA',
      hasExpert: false
    },
    'CITOPLASMATICO APARATO DE GOLGI': {
      acCode: 'AC-22',
      name: 'Citoplasmatico Aparato de Golgi',
      hasExpert: false
    }
  },

  // ========== NIVEL EXPERTO - NUCLEOLAR ==========
  NUCLEOLAR_EXPERT: {
    'NUCLEOLAR HOMOGENEO': {
      acCode: 'AC-8',
      name: 'Nucleolar Homogeneo'
    },
    'NUCLEOLAR GRUMOSO': {
      acCode: 'AC-9',
      name: 'Nucleolar Grumoso'
    },
    'NUCLEOLAR PUNTEADO': {
      acCode: 'AC-10',
      name: 'Nucleolar Punteado'
    }
  },

  // ========== NIVEL EXPERTO - CITOPLASMATICO GRANULAR ==========
  CYTOPLASMIC_SPECKLED_EXPERT: {
    'CITOPLASMATICO GRANULAR FINO DENSO': {
      acCode: 'AC-19',
      name: 'Citoplasmatico Granular Fino Denso'
    },
    'CITOPLASMATICO GRANULAR FINO': {
      acCode: 'AC-20',
      name: 'Citoplasmatico Granular Fino'
    }
  },

  // ========== NIVEL EXPERTO - MITOTICO ==========
  MITOTIC_EXPERT: {
    'MITOTICO CENTROSOMA': {
      acCode: 'AC-24',
      name: 'Mitotico Centrosoma'
    },
    'HUSO MITOTICO': {
      acCode: 'AC-25',
      name: 'Huso Mitotico'
    },
    'MITOTICO NuMA': {
      acCode: 'AC-26',
      name: 'Mitotico NuMA'
    },
    'MITOTICO CUERPO MEDIO': {
      acCode: 'AC-27',
      name: 'Mitotico Cuerpo Medio'
    },
    'MITOTICO ENVOLTURA CROMOSOMICA': {
      acCode: 'AC-28',
      name: 'Mitotico Envoltura Cromosomica'
    }
  }
};

/**
 * Obtiene la información completa de una clase según el nivel
 * 
 * @param {string} level - Nivel de clasificación (general, competente, experto)
 * @param {string} className - Nombre de la clase predicha
 * @returns {Object|null} Información de la clase o null si no existe
 */
export const getClassInfo = (level, className) => {
  if (!className) return null;
  
  const classNameUpper = className.toUpperCase();
  
  switch (level) {
    case ClassificationLevel.GENERAL:
      return ACMapping.GENERAL[classNameUpper] || null;
      
    case ClassificationLevel.COMPETENTE:
      // Buscar en ambos mapeos de competente
      return ACMapping.NUCLEAR_COMPETENTE[classNameUpper] || 
             ACMapping.CYTOPLASMIC_COMPETENTE[classNameUpper] || 
             null;
      
    case ClassificationLevel.EXPERTO:
      // Buscar en todos los mapeos de experto
      return ACMapping.NUCLEOLAR_EXPERT[classNameUpper] || 
             ACMapping.CYTOPLASMIC_SPECKLED_EXPERT[classNameUpper] || 
             ACMapping.MITOTIC_EXPERT[classNameUpper] || 
             null;
      
    default:
      return null;
  }
};

/**
 * Formatea la predicción final sin código AC
 * 
 * REGLAS DE FORMATEO:
 * - Todos los niveles (GENERAL, COMPETENTE, EXPERTO): Solo nombre, sin código AC
 * 
 * @param {string} level - Nivel de clasificación alcanzado
 * @param {string} className - Nombre de la clase predicha
 * @returns {string} String formateado (solo nombre)
 */
export const formatPredictionWithAC = (level, className) => {
  if (!className) return className || 'Desconocido';
  
  const classInfo = getClassInfo(level, className);
  
  if (!classInfo) {
    return className;
  }
  
  const name = classInfo.name || className;
  
  // Siempre retornar solo el nombre, sin código AC
  return name;
};

/**
 * Obtiene el nombre completo formateado de una clase
 * Si no se especifica nivel, intenta buscar en todos los niveles
 * 
 * @param {string} className - Nombre de la clase
 * @param {string} level - Nivel de clasificación (opcional)
 * @returns {string} Nombre completo formateado
 */
export const getFormattedClassName = (className, level = null) => {
  if (!className) return 'Desconocido';
  
  if (level) {
    return formatPredictionWithAC(level, className);
  }
  
  // Si no se especifica nivel, buscar en todos
  const levels = [
    ClassificationLevel.EXPERTO,
    ClassificationLevel.COMPETENTE,
    ClassificationLevel.GENERAL
  ];
  
  for (const lvl of levels) {
    const classInfo = getClassInfo(lvl, className);
    if (classInfo) {
      return formatPredictionWithAC(lvl, className);
    }
  }
  
  return className;
};

/**
 * Obtiene la clase general de una predicción
 * Útil para determinar colores por categoría
 * 
 * @param {string} className - Nombre de la clase predicha
 * @returns {string|null} Clase general (NUCLEAR, CITOPLASMATICO, MITOTICO, NEGATIVO)
 */
export const getGeneralClass = (className) => {
  if (!className) return null;
  
  const classNameUpper = className.toUpperCase();
  
  // Verificar si es una clase general directamente
  if (ACMapping.GENERAL[classNameUpper]) {
    return classNameUpper;
  }
  
  // Si contiene NUCLEAR (excepto NUCLEOLAR que es nivel competente)
  if (classNameUpper.includes('NUCLEAR') && !classNameUpper.includes('NUCLEOLAR')) {
    return 'NUCLEAR';
  }
  
  // Si contiene NUCLEOLAR
  if (classNameUpper.includes('NUCLEOLAR')) {
    return 'NUCLEAR';
  }
  
  // Si contiene CITOPLASMATICO
  if (classNameUpper.includes('CITOPLASM')) {
    return 'CITOPLASMATICO';
  }
  
  // Si contiene MITOTICO
  if (classNameUpper.includes('MITOT')) {
    return 'MITOTICO';
  }
  
  // Si es NEGATIVO
  if (classNameUpper.includes('NEGATIV')) {
    return 'NEGATIVO';
  }
  
  return null;
};

/**
 * Normaliza la predicción del API al formato esperado por el enum PredictionClass del backend
 * Maneja casos especiales de capitalización como "NuMA"
 * 
 * @param {string} prediction - Predicción del modelo (puede venir en varios formatos)
 * @returns {string} Predicción normalizada que coincide EXACTAMENTE con PredictionClass enum
 */
export const normalizePredictionToEnum = (prediction) => {
  if (!prediction) return 'NEGATIVO';
  
  // Limpiar la predicción: remover códigos AC y normalizar espacios
  let cleaned = prediction
    .trim()
    .replace(/^AC-\d+\s*/i, '') // Remover "AC-26 " al inicio
    .replace(/\s+/g, ' ') // Normalizar espacios múltiples a uno solo
    .trim();
  
  // Convertir a mayúsculas para comparación
  const upperCleaned = cleaned.toUpperCase();
  
  // Mapeo EXACTO de variaciones a valores del enum
  // ⚠️ IMPORTANTE: Estos valores deben coincidir EXACTAMENTE con el enum del backend
  const enumMap = {
    // Nivel General
    'NEGATIVO': 'NEGATIVO',
    'NUCLEAR': 'NUCLEAR',
    'CITOPLASMATICO': 'CITOPLASMATICO',
    'MITOTICO': 'MITOTICO',
    
    // Nivel Competente - Nuclear
    'NUCLEAR HOMOGENEO': 'NUCLEAR HOMOGENEO',
    'NUCLEAR GRANULAR FINO DENSO': 'NUCLEAR GRANULAR FINO DENSO',
    'NUCLEAR CENTROMERO': 'NUCLEAR CENTROMERO',
    'NUCLEAR GRANULAR': 'NUCLEAR GRANULAR',
    'NUCLEOLAR': 'NUCLEOLAR',
    
    // Nivel Competente - Citoplasmatico
    'CITOPLASMATICO FIBRILAR': 'CITOPLASMATICO FIBRILAR',
    'CITOPLASMATICO PUNTOS DISCRETOS': 'CITOPLASMATICO PUNTOS DISCRETOS',
    'CITOPLASMATICO GRANULAR': 'CITOPLASMATICO GRANULAR',
    'CITOPLASMATICO RETICULAR': 'CITOPLASMATICO RETICULAR',
    'CITOPLASMATICO APARATO DE GOLGI': 'CITOPLASMATICO APARATO DE GOLGI',
    
    // Nivel Experto - Nucleolar
    'NUCLEOLAR HOMOGENEO': 'NUCLEOLAR HOMOGENEO',
    'NUCLEOLAR GRUMOSO': 'NUCLEOLAR GRUMOSO',
    'NUCLEOLAR PUNTEADO': 'NUCLEOLAR PUNTEADO',
    
    // Nivel Experto - Citoplasmatico Granular
    'CITOPLASMATICO GRANULAR FINO DENSO': 'CITOPLASMATICO GRANULAR FINO DENSO',
    'CITOPLASMATICO GRANULAR FINO': 'CITOPLASMATICO GRANULAR FINO',
    
    // Nivel Experto - Mitotico
    'MITOTICO CENTROSOMA': 'MITOTICO CENTROSOMA',
    'HUSO MITOTICO': 'HUSO MITOTICO',
    'MITOTICO NUMA': 'MITOTICO NuMA', // ⚠️ CASO ESPECIAL: Backend espera "NuMA"
    'MITOTICO CUERPO MEDIO': 'MITOTICO CUERPO MEDIO',
    'MITOTICO ENVOLTURA CROMOSOMICA': 'MITOTICO ENVOLTURA CROMOSOMICA'
  };
  
  // Buscar coincidencia exacta (ignorando mayúsculas/minúsculas)
  const enumValue = enumMap[upperCleaned];
  
  if (enumValue) {
    return enumValue;
  }
  
  // Si no encuentra coincidencia, intentar buscar de forma más flexible
  // Buscar si contiene alguna de las palabras clave
  for (const [key, value] of Object.entries(enumMap)) {
    if (upperCleaned.includes(key)) {
      return value;
    }
  }
  
  // Si nada funciona, devolver la predicción limpia en mayúsculas
  console.warn(`⚠️ Predicción no reconocida: "${prediction}" → Normalizada a: "${upperCleaned}"`);
  return upperCleaned;
};
