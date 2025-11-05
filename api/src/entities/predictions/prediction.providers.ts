/**
 * Provider para la entidad Prediction
 * 
 * Proporciona el repositorio de Prediction para inyección de dependencias
 */

import { DataSource } from 'typeorm';
import { Prediction } from './prediction.entity';

export const predictionProviders = [
  {
    provide: 'PREDICTION_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Prediction),
    inject: ['DATA_SOURCE'],
  },
];
