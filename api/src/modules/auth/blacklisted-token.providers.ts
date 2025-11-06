/**
 * Proveedor de repositorio para tokens en blacklist
 * 
 * Funcionalidades:
 * - Configura la inyección de dependencias del repositorio BlacklistedToken
 * - Conecta la entidad BlacklistedToken con el DataSource de TypeORM
 * - Permite el uso del patrón Repository en TokenBlacklistService
 * 
 * Token: 'BLACKLISTED_TOKEN_REPOSITORY'
 * Uso: Se inyecta en TokenBlacklistService para operaciones de blacklist
 */

import { DataSource } from 'typeorm';
import { BlacklistedToken } from '../../entities/auth/blacklisted-token.entity';

export const blacklistedTokenProviders = [
  {
    provide: 'BLACKLISTED_TOKEN_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(BlacklistedToken),
    inject: ['DATA_SOURCE'],
  },
];
