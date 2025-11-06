/**
 * Datos de prueba para exámenes médicos
 * Separados del componente principal para mejor organización
 */

export const examTestData = [
  {
    id: 1,
    patientName: 'María Rodríguez',
    patientDocument: '1098765432',
    patientEmail: 'maria.rodriguez@email.com',
    patientPhoneNumber: '3001234567',
    patientPhonePrefix: '+57',
    dateTime: '2025-05-15T09:30:00',
    testType: 'ANA\'s',
    result: 'POSITIVO',
    confidence: 95,
    pattern: 'Nuclear',
    validated: true,
    images: ['ana_sample_1.jpg', 'ana_sample_2.jpg'],
    observations: 'Patrón homogéneo con alta intensidad de fluorescencia. Se observa tinción nuclear difusa en la mayoría de las células analizadas.',
    technician: 'Dr. Juan Carlos Pérez',
    laboratory: 'Laboratorio Clínico Higuera Escalante S.A.S'
  },
  {
    id: 2,
    patientName: 'Juan Pérez',
    patientDocument: '1087654321',
    patientEmail: 'juan.perez@email.com',
    patientPhoneNumber: '3109876543',
    patientPhonePrefix: '+57',
    dateTime: '2025-05-15T10:15:00',
    testType: 'ANA\'s',
    result: 'NEGATIVO',
    confidence: 87,
    pattern: 'Negativo',
    validated: true,
    images: ['ana_sample_9.jpg'],
    observations: 'No se observan patrones significativos de fluorescencia. Resultado negativo para anticuerpos antinucleares.',
    technician: 'Dra. Ana María López',
    laboratory: 'Laboratorio Clínico Higuera Escalante S.A.S'
  },
  {
    id: 3,
    patientName: 'Carlos Gómez',
    patientDocument: '1076543210',
    patientEmail: 'carlos.gomez@email.com',
    patientPhoneNumber: '3158765432',
    patientPhonePrefix: '+57',
    dateTime: '2025-05-15T11:00:00',
    testType: 'ANA\'s',
    result: 'POSITIVO',
    confidence: 78,
    pattern: 'Mitótico',
    validated: true,
    images: ['ana_sample_3.jpg', 'ana_sample_4.jpg'],
    observations: 'Patrón nucleolar visible en algunas células. Se requiere correlación clínica para determinar significancia.',
    technician: 'Dr. Luis Fernando Ruiz',
    laboratory: 'Laboratorio Clínico Higuera Escalante S.A.S'
  },
  {
    id: 4,
    patientName: 'Ana Martínez',
    patientDocument: '1065432109',
    patientEmail: 'ana.martinez@email.com',
    patientPhoneNumber: '3207654321',
    patientPhonePrefix: '+57',
    dateTime: '2025-05-15T11:45:00',
    testType: 'ANA\'s',
    result: 'POSITIVO',
    confidence: 92,
    pattern: 'Citoplasmático',
    validated: false,
    images: ['ana_sample_10.jpg', 'ana_sample_11.jpg'],
    observations: 'Patrón citoplasmático observado. Pendiente de validación por especialista.',
    technician: 'Dra. Carmen Elena Jiménez',
    laboratory: 'Laboratorio Clínico Higuera Escalante S.A.S'
  },
  {
    id: 5,
    patientName: 'Pedro Sánchez',
    patientDocument: '1054321098',
    patientEmail: 'pedro.sanchez@email.com',
    patientPhoneNumber: '3016543210',
    patientPhonePrefix: '+57',
    dateTime: '2025-05-15T12:30:00',
    testType: 'ANA\'s',
    result: 'NEGATIVO',
    confidence: 89,
    pattern: 'Negativo',
    validated: true,
    images: ['ana_sample_5.jpg'],
    observations: 'Resultado negativo. No se detectan anticuerpos antinucleares significativos.',
    technician: 'Dr. Hernando García',
    laboratory: 'Laboratorio Clínico Higuera Escalante S.A.S'
  },
  {
    id: 6,
    patientName: 'Laura García',
    patientDocument: '1043210987',
    patientEmail: 'laura.garcia@email.com',
    patientPhoneNumber: '3125432109',
    patientPhonePrefix: '+57',
    dateTime: '2025-05-15T13:15:00',
    testType: 'ANA\'s',
    result: 'POSITIVO',
    confidence: 85,
    pattern: 'Nuclear',
    validated: true,
    images: ['ana_sample_12.jpg', 'ana_sample_13.jpg'],
    observations: 'Patrón moteado fino. Se sugiere seguimiento clínico.',
    technician: 'Dra. Patricia Morales',
    laboratory: 'Laboratorio Clínico Higuera Escalante S.A.S'
  },
  {
    id: 7,
    patientName: 'Miguel Torres',
    patientDocument: '1032109876',
    patientEmail: 'miguel.torres@email.com',
    patientPhoneNumber: '3184321098',
    patientPhonePrefix: '+57',
    dateTime: '2025-05-15T14:00:00',
    testType: 'ANA\'s',
    result: 'NEGATIVO',
    confidence: 91,
    pattern: 'Negativo',
    validated: true,
    images: ['ana_sample_8.jpg'],
    observations: 'Resultado claramente negativo. No se observa fluorescencia nuclear específica.',
    technician: 'Dr. Fernando Castro',
    laboratory: 'Laboratorio Clínico Higuera Escalante S.A.S'
  }
];

/**
 * Genera datos de búsquedas recientes basados en los datos de exámenes
 * @param {number} count - Número de búsquedas recientes a generar
 * @returns {Array} Array de exámenes para búsquedas recientes
 */
export const generateRecentSearches = (count = 5) => {
  return examTestData.slice(0, count).map(exam => ({
    ...exam,
    // Fechas aleatorias en el último día para simular búsquedas recientes
    dateTime: new Date(new Date(exam.dateTime).getTime() - Math.random() * 24 * 60 * 60 * 1000).toISOString()
  }));
};