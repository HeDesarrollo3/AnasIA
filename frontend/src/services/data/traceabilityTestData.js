/**
 * Datos de prueba para trazabilidad del sistema
 * Contiene el historial completo de pruebas realizadas por usuarios
 */
import { includesIgnoringAccents } from '../utils/stringUtils';

export const traceabilityTestData = [
  {
    id: 1,
    userName: 'Dr. Juan Carlos Pérez',
    userId: 'USR001',
    userRole: 'Analista Senior',
    dateTime: '2025-10-10T08:30:00',
    patientName: 'María Rodríguez García',
    patientDocument: '1098765432',
    testType: 'ANA\'s',
    activityType: 'Análisis',
    result: 'POSITIVO',
    confidence: 95,
    pattern: 'Nuclear',
    validated: true,
    validatedBy: 'Dr. Ana María López',
    validationDate: '2025-10-10T09:15:00',
    observations: 'Patrón homogéneo detectado con alta confianza',
    changes: 'Análisis inicial realizado. Patrón Nuclear detectado con confianza del 95%.'
  },
  {
    id: 2,
    userName: 'Dra. Ana María López',
    userId: 'USR002',
    userRole: 'Especialista en Inmunología',
    dateTime: '2025-10-10T09:45:00',
    patientName: 'Juan Pérez Martínez',
    patientDocument: '1087654321',
    testType: 'ANA\'s',
    activityType: 'Validación',
    result: 'NEGATIVO',
    confidence: 89,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dr. Luis Fernando Ruiz',
    validationDate: '2025-10-10T10:20:00',
    observations: 'No se observaron patrones significativos',
    changes: 'Validación del resultado. Se confirma resultado NEGATIVO sin modificaciones.'
  },
  {
    id: 3,
    userName: 'Dr. Luis Fernando Ruiz',
    userId: 'USR003',
    userRole: 'Analista',
    dateTime: '2025-10-10T10:15:00',
    patientName: 'Carlos Gómez Silva',
    patientDocument: '1076543210',
    testType: 'ANA\'s',
    activityType: 'Análisis',
    result: 'POSITIVO',
    confidence: 76,
    pattern: 'Mitótico',
    validated: false,
    validatedBy: null,
    validationDate: null,
    observations: 'Requiere verificación adicional',
    changes: 'Análisis completado. Patrón Mitótico identificado con confianza del 76%. Pendiente de validación.'
  },
  {
    id: 4,
    userName: 'Dra. Laura Sánchez',
    userId: 'USR004',
    userRole: 'Analista Senior',
    dateTime: '2025-10-09T14:30:00',
    patientName: 'Ana Martínez López',
    patientDocument: '1065432109',
    testType: 'ANA\'s',
    activityType: 'Análisis',
    result: 'POSITIVO',
    confidence: 92,
    pattern: 'Citoplasmático',
    validated: true,
    validatedBy: 'Dr. Juan Carlos Pérez',
    validationDate: '2025-10-09T15:00:00',
    observations: 'Patrón nuclear identificado correctamente',
    changes: 'Análisis realizado. Resultado POSITIVO con patrón Citoplasmático detectado (92% de confianza).'
  },
  {
    id: 5,
    userName: 'Dr. Miguel Ángel Torres',
    userId: 'USR005',
    userRole: 'Especialista en Inmunología',
    dateTime: '2025-10-09T11:00:00',
    patientName: 'Pedro González Ramírez',
    patientDocument: '1054321098',
    testType: 'ANA\'s',
    activityType: 'Validación',
    result: 'NEGATIVO',
    confidence: 88,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dra. Ana María López',
    validationDate: '2025-10-09T11:30:00',
    observations: 'Resultado negativo confirmado',
    changes: 'Validación realizada. Resultado NEGATIVO confirmado sin modificaciones necesarias.'
  },
  {
    id: 6,
    userName: 'Dra. Carolina Díaz',
    userId: 'USR006',
    userRole: 'Analista',
    dateTime: '2025-10-09T09:20:00',
    patientName: 'Sofía Ramírez Castro',
    patientDocument: '1043210987',
    testType: 'ANA\'s',
    activityType: 'Análisis',
    result: 'NEGATIVO',
    confidence: 91,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dr. Luis Fernando Ruiz',
    validationDate: '2025-10-09T09:50:00',
    observations: 'Sin presencia de anticuerpos antinucleares',
    changes: 'Análisis inicial. Resultado NEGATIVO con confianza del 91%.'
  },
  {
    id: 7,
    userName: 'Dr. Juan Carlos Pérez',
    userId: 'USR001',
    userRole: 'Analista Senior',
    dateTime: '2025-10-08T16:45:00',
    patientName: 'Roberto Silva Mendoza',
    patientDocument: '1032109876',
    testType: 'ANA\'s',
    activityType: 'Análisis',
    result: 'POSITIVO',
    confidence: 84,
    pattern: 'Nuclear',
    validated: true,
    validatedBy: 'Dra. Laura Sánchez',
    validationDate: '2025-10-08T17:15:00',
    observations: 'Patrón moteado observado',
    changes: 'Análisis completado. Patrón Nuclear detectado con 84% de confianza.'
  },
  {
    id: 8,
    userName: 'Dra. Ana María López',
    userId: 'USR002',
    userRole: 'Especialista en Inmunología',
    dateTime: '2025-10-08T13:30:00',
    patientName: 'Isabel Moreno Vega',
    patientDocument: '1021098765',
    testType: 'ANA\'s',
    activityType: 'Corrección',
    result: 'POSITIVO',
    confidence: 87,
    pattern: 'Citoplasmático',
    validated: false,
    validatedBy: null,
    validationDate: null,
    observations: 'Pendiente de validación por especialista',
    changes: 'Corrección realizada: Patrón modificado de Nuclear a Citoplasmático tras revisión manual.'
  },
  {
    id: 9,
    userName: 'Dr. Luis Fernando Ruiz',
    userId: 'USR003',
    userRole: 'Analista',
    dateTime: '2025-10-08T10:00:00',
    patientName: 'Diego Herrera Ortiz',
    patientDocument: '1010987654',
    testType: 'ANA\'s',
    activityType: 'Análisis',
    result: 'NEGATIVO',
    confidence: 93,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dr. Miguel Ángel Torres',
    validationDate: '2025-10-08T10:30:00',
    observations: 'Resultado claro negativo',
    changes: 'Análisis inicial completado. Resultado NEGATIVO confirmado (93% de confianza).'
  },
  {
    id: 10,
    userName: 'Dra. Laura Sánchez',
    userId: 'USR004',
    userRole: 'Analista Senior',
    dateTime: '2025-10-07T15:15:00',
    patientName: 'Valentina Cruz Jiménez',
    patientDocument: '1009876543',
    testType: 'ANA\'s',
    activityType: 'Validación',
    result: 'NEGATIVO',
    confidence: 90,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dra. Carolina Díaz',
    validationDate: '2025-10-07T15:45:00',
    observations: 'Sin marcadores detectados',
    changes: 'Validación completada. Resultado NEGATIVO confirmado sin modificaciones.'
  },
  {
    id: 11,
    userName: 'Dr. Miguel Ángel Torres',
    userId: 'USR005',
    userRole: 'Especialista en Inmunología',
    dateTime: '2025-10-07T11:30:00',
    patientName: 'Andrés Vargas Peña',
    patientDocument: '998765432',
    testType: 'ANA\'s',
    activityType: 'Análisis',
    result: 'POSITIVO',
    confidence: 79,
    pattern: 'Mitótico',
    validated: false,
    validatedBy: null,
    validationDate: null,
    observations: 'Confianza moderada, requiere revisión',
    changes: 'Análisis realizado. Patrón Mitótico detectado con confianza moderada (79%). Requiere validación.'
  },
  {
    id: 12,
    userName: 'Dra. Carolina Díaz',
    userId: 'USR006',
    userRole: 'Analista',
    dateTime: '2025-10-07T08:45:00',
    patientName: 'Camila López Torres',
    patientDocument: '987654321',
    testType: 'ANA\'s',
    activityType: 'Análisis',
    result: 'POSITIVO',
    confidence: 94,
    pattern: 'Nuclear',
    validated: true,
    validatedBy: 'Dr. Juan Carlos Pérez',
    validationDate: '2025-10-07T09:30:00',
    observations: 'Patrón moteado claramente identificado',
    changes: 'Análisis exitoso. Patrón Nuclear detectado con alta confianza (94%).'
  },
  {
    id: 13,
    userName: 'Dr. Juan Carlos Pérez',
    userId: 'USR001',
    userRole: 'Analista Senior',
    dateTime: '2025-10-06T14:20:00',
    patientName: 'Sebastián Ruiz Gómez',
    patientDocument: '976543210',
    testType: 'ANA\'s',
    activityType: 'Validación',
    result: 'NEGATIVO',
    confidence: 86,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dra. Ana María López',
    validationDate: '2025-10-06T14:50:00',
    observations: 'Resultado negativo verificado',
    changes: 'Validación realizada. Resultado NEGATIVO verificado sin cambios necesarios.'
  },
  {
    id: 14,
    userName: 'Dra. Ana María López',
    userId: 'USR002',
    userRole: 'Especialista en Inmunología',
    dateTime: '2025-10-06T10:30:00',
    patientName: 'Daniela Méndez Castro',
    patientDocument: '965432109',
    testType: 'ANA\'s',
    activityType: 'Validación',
    result: 'NEGATIVO',
    confidence: 92,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dr. Luis Fernando Ruiz',
    validationDate: '2025-10-06T11:00:00',
    observations: 'Ausencia de anticuerpos confirmada',
    changes: 'Validación completada. Resultado NEGATIVO confirmado (92% de confianza).'
  },
  {
    id: 15,
    userName: 'Dr. Luis Fernando Ruiz',
    userId: 'USR003',
    userRole: 'Analista',
    dateTime: '2025-10-05T16:00:00',
    patientName: 'Mateo Fernández Silva',
    patientDocument: '954321098',
    testType: 'ANA\'s',
    activityType: 'Corrección',
    result: 'POSITIVO',
    confidence: 81,
    pattern: 'Citoplasmático',
    validated: true,
    validatedBy: 'Dra. Laura Sánchez',
    validationDate: '2025-10-05T16:45:00',
    observations: 'Patrón corregido de Nuclear a Citoplasmático',
    changes: 'Corrección manual realizada:\n- Patrón anterior: Nuclear\n- Patrón corregido: Citoplasmático\n- Motivo: Revisión detallada de la muestra reveló características citoplasmáticas.'
  },
  {
    id: 16,
    userName: 'Dra. Ana María López',
    userId: 'USR002',
    userRole: 'Especialista en Inmunología',
    dateTime: '2025-10-04T11:20:00',
    patientName: 'Valentina Torres Ruiz',
    patientDocument: '943210987',
    testType: 'ANA\'s',
    activityType: 'Corrección',
    result: 'POSITIVO',
    confidence: 72,
    pattern: 'Mitótico',
    validated: true,
    validatedBy: 'Dr. Miguel Ángel Torres',
    validationDate: '2025-10-04T12:00:00',
    observations: 'Resultado corregido - clasificación ajustada manualmente',
    changes: 'Corrección aplicada:\n- Resultado inicial: POSITIVO - Citoplasmático (72%)\n- Resultado corregido: POSITIVO - Mitótico\n- Justificación: Patrones de división celular evidentes tras análisis experto.'
  },
  {
    id: 17,
    userName: 'Dr. Juan Carlos Pérez',
    userId: 'USR001',
    userRole: 'Analista Senior',
    dateTime: '2025-10-03T14:30:00',
    patientName: 'Sebastián Morales Díaz',
    patientDocument: '932109876',
    testType: 'ANA\'s',
    activityType: 'Corrección',
    result: 'POSITIVO',
    confidence: 68,
    pattern: 'Nuclear',
    validated: true,
    validatedBy: 'Dra. Laura Sánchez',
    validationDate: '2025-10-03T15:15:00',
    observations: 'Patrón modificado tras revisión detallada',
    changes: 'Corrección realizada:\n- Patrón inicial: Mitótico (68%)\n- Patrón final: Nuclear\n- Observaciones: Patrón nuclear homogéneo identificado tras microscopía detallada.'
  },
  {
    id: 18,
    userName: 'Dra. Laura Sánchez',
    userId: 'USR004',
    userRole: 'Analista Senior',
    dateTime: '2025-10-02T09:00:00',
    patientName: 'Camila Ruiz Hernández',
    patientDocument: '921098765',
    testType: 'ANA\'s',
    activityType: 'Validación',
    result: 'NEGATIVO',
    confidence: 94,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dr. Luis Fernando Ruiz',
    validationDate: '2025-10-02T09:30:00',
    observations: 'Resultado confirmado sin correcciones',
    changes: 'Validación completada. Resultado NEGATIVO confirmado sin necesidad de modificaciones.'
  },
  {
    id: 19,
    userName: 'Dr. Miguel Ángel Torres',
    userId: 'USR005',
    userRole: 'Especialista en Inmunología',
    dateTime: '2025-10-01T16:45:00',
    patientName: 'Lucas Martínez Gómez',
    patientDocument: '910987654',
    testType: 'ANA\'s',
    activityType: 'Validación',
    result: 'POSITIVO',
    confidence: 88,
    pattern: 'Citoplasmático',
    validated: true,
    validatedBy: 'Dr. Juan Carlos Pérez',
    validationDate: '2025-10-01T17:20:00',
    observations: 'Clasificación correcta confirmada',
    changes: 'Validación realizada. Patrón Citoplasmático confirmado. No se requieren ajustes.'
  },
  {
    id: 20,
    userName: 'Dra. Ana María López',
    userId: 'USR002',
    userRole: 'Especialista en Inmunología',
    dateTime: '2025-09-30T10:15:00',
    patientName: 'Sofía Ramírez López',
    patientDocument: '909876543',
    testType: 'ANA\'s',
    activityType: 'Corrección',
    result: 'POSITIVO',
    confidence: 65,
    pattern: 'Nuclear',
    validated: true,
    validatedBy: 'Dr. Miguel Ángel Torres',
    validationDate: '2025-09-30T11:00:00',
    observations: 'Requirió corrección - patrón ajustado por especialista',
    changes: 'Corrección aplicada por especialista:\n- Análisis inicial: POSITIVO - Mitótico (65%)\n- Resultado corregido: POSITIVO - Nuclear\n- Motivo: Baja confianza inicial. Análisis manual reveló patrón nuclear moteado.'
  }
];

/**
 * Obtiene registros filtrados según criterios
 */
export const filterTraceabilityData = (filters) => {
  let filtered = [...traceabilityTestData];

  if (filters.userName) {
    const searchTerm = filters.userName.trim();
    filtered = filtered.filter(record => 
      includesIgnoringAccents(record.userName, searchTerm) ||
      includesIgnoringAccents(record.userId, searchTerm)
    );
  }

  if (filters.patientName) {
    const searchTerm = filters.patientName.trim();
    filtered = filtered.filter(record =>
      includesIgnoringAccents(record.patientName, searchTerm) ||
      record.patientDocument.includes(searchTerm)
    );
  }

  if (filters.testType && filters.testType !== 'all') {
    filtered = filtered.filter(record => record.testType === filters.testType);
  }

  if (filters.dateFrom) {
    const fromDate = new Date(filters.dateFrom);
    filtered = filtered.filter(record => new Date(record.dateTime) >= fromDate);
  }

  if (filters.dateTo) {
    const toDate = new Date(filters.dateTo);
    toDate.setHours(23, 59, 59, 999);
    filtered = filtered.filter(record => new Date(record.dateTime) <= toDate);
  }

  if (filters.validationStatus === 'validated') {
    filtered = filtered.filter(record => record.validated);
  } else if (filters.validationStatus === 'pending') {
    filtered = filtered.filter(record => !record.validated);
  }

  return filtered;
};
