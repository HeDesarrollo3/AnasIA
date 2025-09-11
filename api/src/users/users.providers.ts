/**
 * Proveedor de repositorio para la entidad Usuario
 * 
 * Funcionalidades:
 * - Configura la inyección de dependencias del repositorio Usuario
 * - Conecta la entidad Usuario con el DataSource de TypeORM
 * - Permite el uso del patrón Repository en UsersService
 * 
 * Token: 'USUARIO_REPOSITORY'
 * Uso: Se inyecta en UsersService para operaciones de base de datos
 */

import { DataSource } from 'typeorm';
import { Usuario } from './entities/users.entity';

export const usuarioProviders = [
  {
    provide: 'USUARIO_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(Usuario),
    inject: ['DATA_SOURCE'],
  },
];