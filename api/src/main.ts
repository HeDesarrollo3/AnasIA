/**
 * Punto de entrada principal de la aplicación NestJS
 * 
 * Funcionalidades:
 * - Inicializa la aplicación NestJS
 * - Configura CORS para permitir peticiones desde el frontend
 * - Define el puerto de escucha (8001 por defecto)
 * - Bootstrapea todos los módulos y servicios
 * - Configura la zona horaria de Colombia (America/Bogota UTC-5)
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

// Configurar zona horaria de Colombia antes de iniciar la aplicación
process.env.TZ = 'America/Bogota';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Configurar CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  const port = Number(process.env.PORT);
  await app.listen(port);
  console.log(`Application is running on port ${port}`);
  console.log(`Timezone: ${process.env.TZ}`);
}
bootstrap();
