/**
 * Providers para la entidad Patient
 * 
 * Proporciona el repositorio de pacientes para inyección de dependencias
 */

import { DataSource } from 'typeorm';
import { Patient } from './patient.entity';

export const patientProviders = [
  {
    provide: 'PATIENT_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Patient),
    inject: ['DATA_SOURCE'],
  },
];
