/**
 * Módulo de gestión de trazabilidad
 * 
 * Funcionalidades:
 * - Configura el servicio de trazabilidad para registro de acciones
 * - Configura el controlador para consulta de trazabilidades
 * - Importa el módulo de base de datos para acceso a datos
 * - Exporta TraceabilityService para uso en otros módulos
 * 
 * Servicios incluidos:
 * - TraceabilityService: Registro y consulta de acciones en el sistema
 * - TraceabilityController: Endpoints REST para consulta de trazabilidades
 */

import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { traceabilityProviders } from '../../entities/traceabilities/traceability.providers';
import { userProviders } from '../../entities/users/users.providers';
import { patientProviders } from '../../entities/patients/patient.providers';
import { resultProviders } from '../../entities/results/result.providers';
import { correctedResultProviders } from '../../entities/corrections/corrected-result.providers';
import { predictionProviders } from '../../entities/predictions/prediction.providers';
import { TraceabilityService } from './traceability.service';
import { TraceabilityController } from './traceability.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [TraceabilityController],
  providers: [
    ...traceabilityProviders,
    ...userProviders,
    ...patientProviders,
    ...resultProviders,
    ...correctedResultProviders,
    ...predictionProviders,
    TraceabilityService,
  ],
  exports: [TraceabilityService],
})
export class TraceabilityModule {}
