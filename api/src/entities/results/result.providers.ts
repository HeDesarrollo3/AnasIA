/**
 * Providers para la entidad Result
 * 
 * Proporciona el repositorio de resultados para inyección de dependencias
 */

import { DataSource } from 'typeorm';
import { Result } from './result.entity';

export const resultProviders = [
  {
    provide: 'RESULT_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Result),
    inject: ['DATA_SOURCE'],
  },
];
