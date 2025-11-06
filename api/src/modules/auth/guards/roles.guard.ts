/**
 * Guard de Roles para NestJS
 * 
 * Protege rutas verificando que el usuario autenticado tenga el rol requerido
 * 
 * Uso:
 * @UseGuards(PassportJwtAuthGuard, RolesGuard)
 * @Roles(UserRole.ADMIN)
 * 
 * Funcionamiento:
 * 1. Obtiene los roles requeridos del decorador @Roles
 * 2. Extrae el usuario del request (inyectado por PassportJwtAuthGuard)
 * 3. Verifica que el rol del usuario esté en los roles permitidos
 * 
 * Importante: Este guard debe usarse DESPUÉS de PassportJwtAuthGuard
 * para asegurar que el usuario esté autenticado
 */

import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../../entities/users/usuario.types';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      // Si no se especificaron roles, permitir acceso
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Usuario no autenticado');
    }

    const hasRole = requiredRoles.some((role) => user.role === role);

    if (!hasRole) {
      throw new ForbiddenException('No tienes permisos para acceder a este recurso');
    }

    return true;
  }
}
