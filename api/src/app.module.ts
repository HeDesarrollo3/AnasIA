/**
 * Módulo raíz de la aplicación NestJS
 * 
 * Funcionalidades:
 * - Configura variables de entorno globalmente
 * - Importa y organiza todos los módulos principales
 * - Establece la arquitectura modular de la aplicación
 * 
 * Módulos incluidos:
 * - DatabaseModule: Conexión a base de datos
 * - TraceabilityModule: Registro de trazabilidad de acciones
 * - FilesModule: Gestión de archivos e imágenes
 * - UsersModule: Gestión de usuarios
 * - PatientsModule: Gestión de pacientes
 * - ResultsModule: Gestión de resultados y correcciones
 * - ReportsModule: Consulta de reportes médicos finalizados
 * - AuthModule: Autenticación y autorización
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './modules/database/database.module';
import { TraceabilityModule } from './modules/traceability/traceability.module';
import { FilesModule } from './modules/files/files.module';
import { UsersModule } from './modules/users/users.module';
import { PatientsModule } from './modules/patients/patients.module';
import { ResultsModule } from './modules/results/results.module';
import { ReportsModule } from './modules/reports/reports.module';
import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DatabaseModule,
    TraceabilityModule,
    FilesModule,  // Módulo de gestión de archivos
    UsersModule,
    PatientsModule,
    ResultsModule,
    ReportsModule, // Módulo de reportes médicos
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
