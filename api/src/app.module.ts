/**
 * Módulo raíz de la aplicación NestJS
 * 
 * Funcionalidades:
 * - Configura variables de entorno globalmente
 * - Importa y organiza todos los módulos principales
 * - Establece la arquitectura modular de la aplicación
 * 
 * Módulos incluidos:
 * - UsersModule: Gestión de usuarios
 * - AuthModule: Autenticación y autorización
 * - DatabaseModule: Conexión a base de datos
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { PatientsModule } from './patients/patients.module';
import { ResultsModule } from './results/results.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    UsersModule, 
    AuthModule, 
    DatabaseModule, PatientsModule, ResultsModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
