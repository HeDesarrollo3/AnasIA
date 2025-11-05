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
 * - UsersModule: Gestión de usuarios
 * - PatientsModule: Gestión de pacientes
 * - ResultsModule: Gestión de resultados y correcciones
 * - AuthModule: Autenticación y autorización
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { TraceabilityModule } from './traceability/traceability.module';
import { FilesModule } from './files/files.module';
import { UsersModule } from './users/users.module';
import { PatientsModule } from './patients/patients.module';
import { ResultsModule } from './results/results.module';
import { AuthModule } from './auth/auth.module';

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
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
