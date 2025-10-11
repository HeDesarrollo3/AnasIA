/**
 * Datos de prueba para trazabilidad del sistema
 * Contiene el historial completo de pruebas realizadas por usuarios
 */

export const traceabilityTestData = [
  {
    id: 1,
    userName: 'Dr. Juan Carlos Pérez',
    userId: 'USR001',
    dateTime: '2025-10-10T08:30:00',
    patientName: 'María Rodríguez García',
    patientDocument: '1098765432',
    testType: 'ANA\'s',
    result: 'POSITIVO',
    confidence: 95,
    pattern: 'Nuclear',
    validated: true,
    validatedBy: 'Dr. Ana María López',
    validationDate: '2025-10-10T09:15:00',
    observations: 'Patrón homogéneo detectado con alta confianza'
  },
  {
    id: 2,
    userName: 'Dra. Ana María López',
    userId: 'USR002',
    dateTime: '2025-10-10T09:45:00',
    patientName: 'Juan Pérez Martínez',
    patientDocument: '1087654321',
    testType: 'ANA\'s',
    result: 'NEGATIVO',
    confidence: 89,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dr. Luis Fernando Ruiz',
    validationDate: '2025-10-10T10:20:00',
    observations: 'No se observaron patrones significativos'
  },
  {
    id: 3,
    userName: 'Dr. Luis Fernando Ruiz',
    userId: 'USR003',
    dateTime: '2025-10-10T10:15:00',
    patientName: 'Carlos Gómez Silva',
    patientDocument: '1076543210',
    testType: 'ANA\'s',
    result: 'POSITIVO',
    confidence: 76,
    pattern: 'Mitótico',
    validated: false,
    validatedBy: null,
    validationDate: null,
    observations: 'Requiere verificación adicional'
  },
  {
    id: 4,
    userName: 'Dra. Laura Sánchez',
    userId: 'USR004',
    dateTime: '2025-10-09T14:30:00',
    patientName: 'Ana Martínez López',
    patientDocument: '1065432109',
    testType: 'ANA\'s',
    result: 'POSITIVO',
    confidence: 92,
    pattern: 'Citoplasmático',
    validated: true,
    validatedBy: 'Dr. Juan Carlos Pérez',
    validationDate: '2025-10-09T15:00:00',
    observations: 'Patrón nuclear identificado correctamente'
  },
  {
    id: 5,
    userName: 'Dr. Miguel Ángel Torres',
    userId: 'USR005',
    dateTime: '2025-10-09T11:00:00',
    patientName: 'Pedro González Ramírez',
    patientDocument: '1054321098',
    testType: 'ANA\'s',
    result: 'NEGATIVO',
    confidence: 88,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dra. Ana María López',
    validationDate: '2025-10-09T11:30:00',
    observations: 'Resultado negativo confirmado'
  },
  {
    id: 6,
    userName: 'Dra. Carolina Díaz',
    userId: 'USR006',
    dateTime: '2025-10-09T09:20:00',
    patientName: 'Sofía Ramírez Castro',
    patientDocument: '1043210987',
    testType: 'ANA\'s',
    result: 'NEGATIVO',
    confidence: 91,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dr. Luis Fernando Ruiz',
    validationDate: '2025-10-09T09:50:00',
    observations: 'Sin presencia de anticuerpos antinucleares'
  },
  {
    id: 7,
    userName: 'Dr. Juan Carlos Pérez',
    userId: 'USR001',
    dateTime: '2025-10-08T16:45:00',
    patientName: 'Roberto Silva Mendoza',
    patientDocument: '1032109876',
    testType: 'ANA\'s',
    result: 'POSITIVO',
    confidence: 84,
    pattern: 'Nuclear',
    validated: true,
    validatedBy: 'Dra. Laura Sánchez',
    validationDate: '2025-10-08T17:15:00',
    observations: 'Patrón moteado observado'
  },
  {
    id: 8,
    userName: 'Dra. Ana María López',
    userId: 'USR002',
    dateTime: '2025-10-08T13:30:00',
    patientName: 'Isabel Moreno Vega',
    patientDocument: '1021098765',
    testType: 'ANA\'s',
    result: 'POSITIVO',
    confidence: 87,
    pattern: 'Citoplasmático',
    validated: false,
    validatedBy: null,
    validationDate: null,
    observations: 'Pendiente de validación por especialista'
  },
  {
    id: 9,
    userName: 'Dr. Luis Fernando Ruiz',
    userId: 'USR003',
    dateTime: '2025-10-08T10:00:00',
    patientName: 'Diego Herrera Ortiz',
    patientDocument: '1010987654',
    testType: 'ANA\'s',
    result: 'NEGATIVO',
    confidence: 93,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dr. Miguel Ángel Torres',
    validationDate: '2025-10-08T10:30:00',
    observations: 'Resultado claro negativo'
  },
  {
    id: 10,
    userName: 'Dra. Laura Sánchez',
    userId: 'USR004',
    dateTime: '2025-10-07T15:15:00',
    patientName: 'Valentina Cruz Jiménez',
    patientDocument: '1009876543',
    testType: 'ANA\'s',
    result: 'NEGATIVO',
    confidence: 90,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dra. Carolina Díaz',
    validationDate: '2025-10-07T15:45:00',
    observations: 'Sin marcadores detectados'
  },
  {
    id: 11,
    userName: 'Dr. Miguel Ángel Torres',
    userId: 'USR005',
    dateTime: '2025-10-07T11:30:00',
    patientName: 'Andrés Vargas Peña',
    patientDocument: '998765432',
    testType: 'ANA\'s',
    result: 'POSITIVO',
    confidence: 79,
    pattern: 'Mitótico',
    validated: false,
    validatedBy: null,
    validationDate: null,
    observations: 'Confianza moderada, requiere revisión'
  },
  {
    id: 12,
    userName: 'Dra. Carolina Díaz',
    userId: 'USR006',
    dateTime: '2025-10-07T08:45:00',
    patientName: 'Camila López Torres',
    patientDocument: '987654321',
    testType: 'ANA\'s',
    result: 'POSITIVO',
    confidence: 94,
    pattern: 'Nuclear',
    validated: true,
    validatedBy: 'Dr. Juan Carlos Pérez',
    validationDate: '2025-10-07T09:30:00',
    observations: 'Patrón moteado claramente identificado'
  },
  {
    id: 13,
    userName: 'Dr. Juan Carlos Pérez',
    userId: 'USR001',
    dateTime: '2025-10-06T14:20:00',
    patientName: 'Sebastián Ruiz Gómez',
    patientDocument: '976543210',
    testType: 'ANA\'s',
    result: 'NEGATIVO',
    confidence: 86,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dra. Ana María López',
    validationDate: '2025-10-06T14:50:00',
    observations: 'Resultado negativo verificado'
  },
  {
    id: 14,
    userName: 'Dra. Ana María López',
    userId: 'USR002',
    dateTime: '2025-10-06T10:30:00',
    patientName: 'Daniela Méndez Castro',
    patientDocument: '965432109',
    testType: 'ANA\'s',
    result: 'NEGATIVO',
    confidence: 92,
    pattern: 'Negativo',
    validated: true,
    validatedBy: 'Dr. Luis Fernando Ruiz',
    validationDate: '2025-10-06T11:00:00',
    observations: 'Ausencia de anticuerpos confirmada'
  },
  {
    id: 15,
    userName: 'Dr. Luis Fernando Ruiz',
    userId: 'USR003',
    dateTime: '2025-10-05T16:00:00',
    patientName: 'Mateo Fernández Silva',
    patientDocument: '954321098',
    testType: 'ANA\'s',
    result: 'POSITIVO',
    confidence: 81,
    pattern: 'Citoplasmático',
    validated: true,
    validatedBy: 'Dra. Laura Sánchez',
    validationDate: '2025-10-05T16:45:00',
    observations: 'Patrón periférico detectado'
  }
];

/**
 * Obtiene registros filtrados según criterios
 */
export const filterTraceabilityData = (filters) => {
  let filtered = [...traceabilityTestData];

  if (filters.userName) {
    const searchTerm = filters.userName.toLowerCase();
    filtered = filtered.filter(record => 
      record.userName.toLowerCase().includes(searchTerm) ||
      record.userId.toLowerCase().includes(searchTerm)
    );
  }

  if (filters.patientName) {
    const searchTerm = filters.patientName.toLowerCase();
    filtered = filtered.filter(record =>
      record.patientName.toLowerCase().includes(searchTerm) ||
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
