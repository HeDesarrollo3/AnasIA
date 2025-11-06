/**
 * Módulo de gestión de pacientes
 * 
 * Funcionalidades:
 * - Configura todos los servicios relacionados con pacientes
 * - Importa el módulo de base de datos para acceso a datos
 * - Importa el módulo de trazabilidad para registro de acciones
 * - Exporta PatientsService para uso en otros módulos (especialmente Results)
 * 
 * Servicios incluidos:
 * - PatientsService: CRUD de pacientes y lógica de negocio
 */

import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { TraceabilityModule } from '../traceability/traceability.module';
import { patientProviders } from '../../entities/patients/patient.providers';
import { PatientsController } from './patients.controller';
import { PatientsService } from './patients.service';

@Module({
  imports: [DatabaseModule, TraceabilityModule],
  controllers: [PatientsController],
  providers: [
    ...patientProviders,
    PatientsService,
  ],
  exports: [PatientsService]
})
export class PatientsModule {}
