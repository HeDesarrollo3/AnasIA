/**
 * Módulo de gestión de resultados médicos y correcciones
 * 
 * Funcionalidades:
 * - Configura todos los servicios relacionados con resultados y correcciones
 * - Importa el módulo de base de datos para acceso a datos
 * - Importa repositorios de pacientes, usuarios y correcciones
 * - Exporta ResultsService para uso en otros módulos
 * 
 * Servicios incluidos:
 * - ResultsService: CRUD de resultados, correcciones y lógica de negocio
 * 
 * Dependencias:
 * - DatabaseModule: Conexión a base de datos
 * - Patient, User, CorrectedResult repositories: Validaciones y relaciones
 */

import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { resultProviders } from '../entities/results/result.providers';
import { patientProviders } from '../entities/patients/patient.providers';
import { userProviders } from '../entities/users/users.providers';
import { correctedResultProviders } from '../entities/corrections/corrected-result.providers';
import { ResultsController } from './results.controller';
import { ResultsService } from './results.service';

@Module({
  imports: [DatabaseModule],
  controllers: [ResultsController],
  providers: [
    ...resultProviders,
    ...patientProviders,
    ...userProviders,
    ...correctedResultProviders,
    ResultsService,
  ],
  exports: [ResultsService]
})
export class ResultsModule {}
