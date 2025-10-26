/**
 * Providers para la entidad Traceability
 * 
 * Proporciona el repositorio de trazabilidades para inyección de dependencias
 */

import { DataSource } from 'typeorm';
import { Traceability } from './traceability.entity';

export const traceabilityProviders = [
  {
    provide: 'TRACEABILITY_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Traceability),
    inject: ['DATA_SOURCE'],
  },
];
