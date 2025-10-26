/**
 * Archivo centralizado de exportación de entidades
 * 
 * Facilita las importaciones centralizadas siguiendo el principio DRY
 * Exporta todas las entidades, tipos y providers del sistema
 */

// Auth entities
export * from './auth/blacklisted-token.entity';
export * from './auth/blacklisted-token.types';

// User entities
export * from './users/users.entity';
export * from './users/usuario.types';
export * from './users/users.providers';

// Patient entities
export * from './patients/patient.entity';
export * from './patients/patient.types';
export * from './patients/patient.providers';

// Result entities
export * from './results/result.entity';
export * from './results/result.types';
export * from './results/result.providers';

// Image entities
export * from './images/image.entity';
export * from './images/image.providers';

// Correction entities
export * from './corrections/corrected-result.entity';
export * from './corrections/corrected-result.providers';

// Traceability entities
export * from './traceabilities/traceability.entity';
export * from './traceabilities/traceability.types';
export * from './traceabilities/traceability.providers';
