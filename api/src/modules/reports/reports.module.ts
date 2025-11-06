/**
 * Módulo de Reportes Médicos
 * 
 * Proporciona endpoints para consulta de reportes médicos finalizados
 * 
 * Importaciones:
 * - DatabaseModule: Para acceso a repositorios
 * 
 * Proveedores:
 * - resultProviders: Repositorio de resultados
 * - patientProviders: Repositorio de pacientes
 * - userProviders: Repositorio de usuarios
 * - correctedResultProviders: Repositorio de correcciones
 * - predictionProviders: Repositorio de predicciones
 * - traceabilityProviders: Repositorio de trazabilidad
 * - ReportsService: Lógica de negocio de reportes
 * 
 * Controladores:
 * - ReportsController: Endpoints HTTP para reportes
 * 
 * Exportaciones:
 * - ReportsService: Para uso en otros módulos si es necesario
 */

import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { resultProviders } from '../../entities/results/result.providers';
import { patientProviders } from '../../entities/patients/patient.providers';
import { userProviders } from '../../entities/users/users.providers';
import { correctedResultProviders } from '../../entities/corrections/corrected-result.providers';
import { predictionProviders } from '../../entities/predictions/prediction.providers';
import { traceabilityProviders } from '../../entities/traceabilities/traceability.providers';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';

@Module({
  imports: [DatabaseModule],
  controllers: [ReportsController],
  providers: [
    ...resultProviders,
    ...patientProviders,
    ...userProviders,
    ...correctedResultProviders,
    ...predictionProviders,
    ...traceabilityProviders,
    ReportsService,
  ],
  exports: [ReportsService],
})
export class ReportsModule {}
