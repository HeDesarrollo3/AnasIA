/**
 * Servicio para manejo seguro de contraseñas
 * 
 * Funcionalidades:
 * - Hashing seguro de contraseñas usando bcrypt
 * - Validación de contraseñas durante el login
 * - Generación automática de salt para cada contraseña
 * 
 * Métodos principales:
 * - hashPassword(): Hashea una contraseña en texto plano
 * - validatePassword(): Compara contraseña plana con hash
 * 
 * Configuración de seguridad:
 * - Algoritmo: bcrypt
 * - Salt rounds: Generados automáticamente por bcrypt
 * - No almacena contraseñas en texto plano
 * 
 * Uso típico:
 * - Creación de usuarios: hashear contraseña antes de guardar
 * - Login: validar contraseña ingresada contra hash almacenado
 * - Cambio de contraseña: hashear nueva contraseña
 */

import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@Injectable()
export class PasswordService {
  async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt();
    return bcrypt.hash(password, salt);
  }

  async validatePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }
}
