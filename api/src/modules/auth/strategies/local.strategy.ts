/**
 * Estrategia Local de Passport para autenticación username/password
 * 
 * Funcionalidades:
 * - Implementa la estrategia 'local' de Passport.js
 * - Valida credenciales de usuario (username/password)
 * - Integra con AuthService para verificación
 * 
 * Configuración:
 * - Campos esperados: 'username' y 'password' (estándar de Passport)
 * - Compatible con formularios HTML y JSON
 * 
 * Flujo de validación:
 * 1. PassportLocalGuard activa esta estrategia
 * 2. Passport extrae username y password del body de la petición
 * 3. Se ejecuta validate() con las credenciales
 * 4. AuthService.validateUser() verifica las credenciales
 * 5. Si son válidas, retorna datos del usuario
 * 6. Si fallan, lanza UnauthorizedException
 * 
 * Método validate():
 * - Parámetros: username (string), password (string)
 * - Retorna: Datos del usuario si es válido
 * - Excepción: UnauthorizedException si las credenciales fallan
 * 
 * Uso típico:
 * - Endpoint de login
 * - Autenticación inicial del usuario
 * - Generación de tokens JWT tras validación exitosa
 */

import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy} from "passport-local";
import { AuthService } from "../auth.service";

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
    constructor(private authService: AuthService) {
        super();
        //por defecto, la estrategia local espera los campos 'username' y 'password' en el cuerpo de la solicitud
    }

    async validate(username: string, password: string): Promise<any> {
        const user = await this.authService.validateUser({
            username,
            password,
        });

        if (!user) {
            throw new UnauthorizedException();
        }
        return user;
    }
}