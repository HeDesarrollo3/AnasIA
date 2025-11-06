/**
 * Constantes de rutas para el módulo de autenticación
 * 
 * Centraliza todas las rutas del módulo para facilitar mantenimiento
 * y evitar duplicación de strings (Principio DRY)
 * 
 * Uso en controladores:
 * @Controller(AUTH_ROUTES.BASE)
 * @Post(AUTH_ROUTES.LOGIN)
 */

export const AUTH_ROUTES = {
  BASE: 'api/v1/auth',
  LOGIN: 'login',              // POST /api/v1/auth/login
  REFRESH_TOKEN: 'refresh-access',  // POST /api/v1/auth/refresh-access
  LOGOUT: 'logout',            // POST /api/v1/auth/logout
  PROFILE: 'perfil',           // GET /api/v1/auth/perfil
} as const;
