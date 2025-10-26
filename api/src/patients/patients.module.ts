/**
 * Módulo de gestión de pacientes
 * 
 * Funcionalidades:
 * - Configura todos los servicios relacionados con pacientes
 * - Importa el módulo de base de datos para acceso a datos
 * - Exporta PatientsService para uso en otros módulos (especialmente Results)
 * 
 * Servicios incluidos:
 * - PatientsService: CRUD de pacientes y lógica de negocio
 */

import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { patientProviders } from '../entities/patients/patient.providers';
import { PatientsController } from './patients.controller';
import { PatientsService } from './patients.service';

@Module({
  imports: [DatabaseModule],
  controllers: [PatientsController],
  providers: [
    ...patientProviders,
    PatientsService,
  ],
  exports: [PatientsService]
})
export class PatientsModule {}
