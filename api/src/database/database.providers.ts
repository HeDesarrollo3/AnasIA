/**
 * Proveedores de conexión a la base de datos
 * 
 * Funcionalidades:
 * - Configura la conexión a SQL Server usando TypeORM
 * - Define parámetros de conexión desde variables de entorno
 * - Habilita sincronización automática y logging de errores
 * - Escanea automáticamente las entidades en el proyecto
 * 
 * Configuración:
 * - Base de datos: Microsoft SQL Server
 * - Sincronización: Habilitada (desarrollo)
 * - Logging: Solo errores y warnings
 * - Encriptación: Deshabilitada para desarrollo local
 */

import { DataSource } from 'typeorm';

export const databaseProviders = [
  {
    provide: 'DATA_SOURCE',
    useFactory: async () => {
      const dataSource = new DataSource({
        type: 'mssql',
        host: process.env.DB_HOST!,
        port: parseInt(process.env.DB_PORT!),
        username: process.env.DB_USERNAME!,
        password: process.env.DB_PASSWORD!,
        database: process.env.DB_NAME!,
        entities: [
            __dirname + '/../**/*.entity{.ts,.js}',
        ],
        synchronize: false, // Por eso se borraron las tablas y se volvieron a crear
        logging: ['error', 'warn'],
        options: {
          encrypt: false,
          trustServerCertificate: true,
        },
      });
      console.log('DB_HOST:', process.env.DB_HOST);
      console.log('DB_PORT:', process.env.DB_PORT)
      return dataSource.initialize();
    },
  },
];