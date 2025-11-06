/**
 * Guard para protección de rutas con tokens JWT
 * 
 * Funcionalidades:
 * - Extiende AuthGuard de Passport con estrategia 'jwt'
 * - Valida tokens JWT en header Authorization: Bearer <token>
 * - Verifica que el token no esté en blacklist
 * - Ejecuta automáticamente JwtStrategy.validate()
 * 
 * Uso:
 * - Se aplica a rutas protegidas (perfil, logout, etc.)
 * - Intercepta peticiones antes del controlador
 * - Extrae y valida el token JWT del header
 * - Verifica blacklist automáticamente
 * 
 * Flujo de validación:
 * 1. Cliente envía petición con header Authorization: Bearer <token>
 * 2. Guard extrae el token del header
 * 3. JwtStrategy decodifica y valida el token
 * 4. JwtStrategy verifica si está en blacklist
 * 5. Si es válido, los datos del usuario se adjuntan a request.user
 * 6. El controlador puede acceder a request.user.userId y request.user.username
 * 
 * Seguridad:
 * - Tokens expirados: Rechazados automáticamente por JWT
 * - Tokens en blacklist: Rechazados por JwtStrategy
 * - Tokens malformados: Rechazados por validación JWT
 */

import { Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

@Injectable()
export class PassportJwtAuthGuard extends AuthGuard('jwt') {}


//que es un guard en nestjs
//Un guard en NestJS es una clase que implementa la interfaz CanActivate y se utiliza para determinar si una solicitud entrante debe ser procesada o denegada. Los guards son útiles para manejar la autenticación, autorización y otras lógicas de control de acceso antes de que la solicitud llegue a los controladores.
//Los guards pueden acceder al contexto de la solicitud a través del objeto ExecutionContext, lo que les permite inspeccionar los encabezados, parámetros, cuerpo de la solicitud y otros detalles relevantes. Si el guard devuelve true, la solicitud continúa su procesamiento; si devuelve false, la solicitud se bloquea y no llega al controlador.

//Los guards se pueden aplicar a nivel de controlador o a nivel de ruta específica utilizando decoradores como @UseGuards(). Esto permite una gran flexibilidad en la aplicación de reglas de acceso en diferentes partes de la aplicación.
//En resumen, los guards en NestJS son una herramienta poderosa para implementar lógica de control de acceso y seguridad en las aplicaciones web construidas con este framework.

//que es bearer token
//Un Bearer Token es un tipo de token de acceso que se utiliza en la autenticación y autorización de API. Es un token que se incluye en el encabezado de autorización de una solicitud HTTP para identificar al usuario o la aplicación que realiza la solicitud. El término "Bearer" indica que el portador del token tiene permiso para acceder a los recursos protegidos.
//El formato típico de un encabezado de autorización con un Bearer Token es el siguiente:
//Authorization: Bearer <token>
//Donde <token> es el token de acceso real que se utiliza para autenticar la solicitud. Este token suele ser un JWT (JSON Web Token) u otro tipo de token generado por el servidor de autenticación.
//Cuando un cliente (como una aplicación web o móvil) realiza una solicitud a una API protegida, incluye el Bearer Token en el encabezado de autorización. El servidor de la API verifica el token para asegurarse de que es válido y que el usuario o la aplicación tiene los permisos necesarios para acceder al recurso solicitado.
