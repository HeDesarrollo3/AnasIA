/**
 * Módulo de configuración de base de datos
 * 
 * Funcionalidades:
 * - Configura y exporta los proveedores de conexión a la base de datos
 * - Centraliza la configuración de TypeORM para toda la aplicación
 * - Permite inyección de dependencias de la conexión de base de datos
 */

import { Module } from '@nestjs/common';
import { databaseProviders } from './database.providers';

@Module({
  providers: [...databaseProviders],
  exports: [...databaseProviders],
})
export class DatabaseModule {}