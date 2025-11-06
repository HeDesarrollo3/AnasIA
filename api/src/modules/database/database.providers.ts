/**
 * Proveedores de conexión a la base de datos
 * 
 * Funcionalidades:
 * - Configura la conexión a SQL Server usando TypeORM
 * - Reutiliza la configuración del DataSource para consistencia
 * - Se usa en runtime por NestJS
 */

import { AppDataSource } from './data-source';

export const databaseProviders = [
  {
    provide: 'DATA_SOURCE',
    useFactory: async () => {
      return AppDataSource.initialize();
    },
  },
];