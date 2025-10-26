/**
 * Tipos y enumeraciones para el módulo de tokens en lista negra
 * 
 * Definiciones:
 * 
 * TokenType - Tipos de tokens JWT:
 * - ACCESS: Token de acceso
 * - REFRESH: Token de refresco
 */

export enum TokenType {
  ACCESS = 'ACCESS',
  REFRESH = 'REFRESH',
}

export const TOKEN_TYPE_CHOICES = [
  { value: TokenType.ACCESS, label: 'Token de Acceso' },
  { value: TokenType.REFRESH, label: 'Token de Refresco' },
];
