/**
 * Guard para autenticación con estrategia local (username/password)
 * 
 * Funcionalidades:
 * - Extiende AuthGuard de Passport con estrategia 'local'
 * - Valida credenciales username/password en endpoint de login
 * - Ejecuta automáticamente LocalStrategy.validate()
 * 
 * Uso:
 * - Se aplica al endpoint POST /login
 * - Intercepta la petición antes del controlador
 * - Si las credenciales son válidas, pasa el usuario al controlador
 * - Si fallan, lanza UnauthorizedException automáticamente
 * 
 * Flujo:
 * 1. Cliente envía POST /login con { username, password }
 * 2. Guard ejecuta LocalStrategy.validate()
 * 3. LocalStrategy llama a AuthService.validateUser()
 * 4. Si es válido, el usuario se adjunta a request.user
 * 5. El controlador puede acceder a request.user
 */

import { Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

@Injectable()
export class PassportLocalGuard extends AuthGuard('local'){}