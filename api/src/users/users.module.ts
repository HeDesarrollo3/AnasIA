/**
 * Módulo de gestión de usuarios
 * 
 * Funcionalidades:
 * - Configura todos los servicios relacionados con usuarios
 * - Importa el módulo de base de datos para acceso a datos
 * - Exporta UsersService para uso en otros módulos (especialmente Auth)
 * - Incluye PasswordService para manejo de contraseñas
 * 
 * Servicios incluidos:
 * - UsersService: CRUD de usuarios y lógica de negocio
 * - PasswordService: Hashing y validación de contraseñas
 */

import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { usuarioProviders } from './users.providers';
import { UsersService } from './users.service';
import { PasswordService } from '../auth/password.service';

@Module({
  imports: [DatabaseModule],
  providers: [
    ...usuarioProviders,
    UsersService,
    PasswordService,
  ],
  exports: [UsersService]
})
export class UsersModule {}