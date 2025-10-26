/**
 * Proveedor de repositorio para la entidad User
 * 
 * Funcionalidades:
 * - Configura la inyección de dependencias del repositorio User
 * - Conecta la entidad User con el DataSource de TypeORM
 * - Permite el uso del patrón Repository en UsersService
 * 
 * Token: 'USER_REPOSITORY'
 * Uso: Se inyecta en UsersService para operaciones de base de datos
 */

import { DataSource } from 'typeorm';
import { User } from './users.entity';

export const userProviders = [
  {
    provide: 'USER_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(User),
    inject: ['DATA_SOURCE'],
  },
];