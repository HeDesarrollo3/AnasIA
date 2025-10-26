/**
 * Providers para la entidad correctedResult
 * 
 * Proporciona el repositorio de correcciones para inyección de dependencias
 */

import { DataSource } from 'typeorm';
import { CorrectedResult } from './corrected-result.entity';

export const correctedResultProviders = [
  {
    provide: 'CORRECTED_RESULT_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(CorrectedResult),
    inject: ['DATA_SOURCE'],
  },
];
