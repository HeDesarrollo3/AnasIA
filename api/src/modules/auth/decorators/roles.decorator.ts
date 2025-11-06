/**
 * Decorador personalizado para definir roles requeridos en rutas
 * 
 * Permite especificar qué roles pueden acceder a un endpoint
 * 
 * Uso:
 * @Roles(UserRole.ADMIN)
 * @Roles(UserRole.ADMIN, UserRole.MODERADOR)
 * 
 * Debe usarse en conjunto con RolesGuard:
 * @UseGuards(PassportJwtAuthGuard, RolesGuard)
 * @Roles(UserRole.ADMIN)
 * async someMethod() { ... }
 */

import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../../entities/users/usuario.types';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
