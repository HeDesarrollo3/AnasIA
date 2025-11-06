/**
 * Módulo de gestión de resultados médicos y correcciones
 * 
 * Funcionalidades:
 * - Configura todos los servicios relacionados con resultados y correcciones
 * - Importa el módulo de base de datos para acceso a datos
 * - Importa el módulo de trazabilidad para registro de acciones
 * - Importa el módulo de archivos para gestión de imágenes
 * - Importa repositorios de pacientes, usuarios, correcciones y predicciones
 * - Exporta ResultsService para uso en otros módulos
 * 
 * Servicios incluidos:
 * - ResultsService: CRUD de resultados, correcciones y lógica de negocio
 * 
 * Dependencias:
 * - DatabaseModule: Conexión a base de datos
 * - TraceabilityModule: Registro de acciones
 * - FilesModule: Gestión de archivos de imágenes
 * - Patient, User, CorrectedResult, Prediction repositories: Validaciones y relaciones
 */

import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { TraceabilityModule } from '../traceability/traceability.module';
import { FilesModule } from '../files/files.module';
import { resultProviders } from '../../entities/results/result.providers';
import { patientProviders } from '../../entities/patients/patient.providers';
import { userProviders } from '../../entities/users/users.providers';
import { correctedResultProviders } from '../../entities/corrections/corrected-result.providers';
import { predictionProviders } from '../../entities/predictions/prediction.providers';
import { ResultsController } from './results.controller';
import { ResultsService } from './results.service';

@Module({
  imports: [
    DatabaseModule,
    TraceabilityModule,
    FilesModule,
  ],
  controllers: [ResultsController],
  providers: [
    ...resultProviders,
    ...patientProviders,
    ...userProviders,
    ...correctedResultProviders,
    ...predictionProviders,
    ResultsService,
  ],
  exports: [ResultsService]
})
export class ResultsModule {}
