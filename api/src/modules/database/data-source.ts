/**
 * Configuración centralizada de DataSource para TypeORM
 * 
 * Este archivo se usa para:
 * - TypeORM CLI (generar/ejecutar migraciones)
 * - Runtime de NestJS (a través de database.providers.ts)
 * 
 * Mantiene una única fuente de verdad para la configuración de BD
 */

import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';

// Cargar variables de entorno
config();

export const AppDataSource = new DataSource({
  type: 'mssql',
  host: process.env.DB_HOST!,
  port: parseInt(process.env.DB_PORT!),
  username: process.env.DB_USERNAME!,
  password: process.env.DB_PASSWORD!,
  database: process.env.DB_NAME!,
  entities: [
    join(__dirname, '../**/*.entity{.ts,.js}'),
    join(__dirname, '../../entities/**/*.entity{.ts,.js}')
  ],
  migrations: [join(__dirname, './migrations/*{.ts,.js}')],
  synchronize: process.env.NODE_ENV === 'development',
  logging: ['error', 'warn', 'migration'],
  options: {
    encrypt: false,
    trustServerCertificate: true,
    useUTC: false, // Usar UTC para consistencia
  },
});
