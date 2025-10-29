/**
 * Script para crear usuario administrador inicial
 * 
 * Funcionalidades:
 * - Crea usuario administrador con datos predefinidos
 * - Verifica si el usuario ya existe antes de crear
 * - Utiliza el contexto completo de la aplicación NestJS
 * - Maneja errores de duplicados y otros conflictos
 * 
 * Datos del administrador:
 * - Username: marian20
 * - Email: marian20@unab.edu.co
 * - Contraseña: Hola12345678 (será hasheada automáticamente)
 * - Rol: ADMIN (con permisos completos)
 * - Nombre completo: Maria Andrea Pongutá Rico
 * - Cargo: Administradora del Sistema
 * - Tarjeta profesional: 1005363326
 * 
 * Características:
 * - Usa NestFactory.createApplicationContext() para acceso completo
 * - Inyecta UsersService para operaciones de usuario
 * - Validaciones automáticas del servicio (unicidad, formato, etc.)
 * - Output detallado del usuario creado
 * - Manejo graceful de errores y duplicados
 * 
 * Flujo de ejecución:
 * 1. Inicializa contexto de aplicación NestJS
 * 2. Obtiene instancia de UsersService
 * 3. Verifica si el usuario ya existe
 * 4. Si no existe, crea el usuario con datos predefinidos
 * 5. Muestra información del usuario creado
 * 6. Cierra el contexto de aplicación correctamente
 * 
 * Uso típico:
 * - Configuración inicial de la aplicación
 * - Deployment en producción
 * - Desarrollo local después de reset de base de datos
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../users/users.service';
import { UserRole } from '../entities/users/usuario.types';

async function createAdminUser() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  try {
    // Datos del usuario administrador
    const adminUserData = {
      username: 'marian20',
      email: 'marian20@unab.edu.co',
      password: 'Hola12345678', // Esta contraseña será hasheada automáticamente
      fullName: 'Maria Andrea Pongutá Rico',
      position: 'Administradora del Sistema',
      professionalCard: '1005363326',
      role: UserRole.ADMIN,
      isActive: true,
    };

    console.log('Creando usuario administrador...');
    
    // Verificar si el usuario ya existe
    const existingUser = await usersService.findByUsername(adminUserData.username);
    if (existingUser) {
      console.log('El usuario administrador ya existe.');
      console.log(`Usuario: ${existingUser.username}`);
      console.log(`Email: ${existingUser.email}`);
      console.log(`Role: ${existingUser.role}`);
      await app.close();
      return;
    }

    // Crear el usuario
    // Para el usuario admin inicial, usamos ID 0 (sistema) como creador
    const newUser = await usersService.create(adminUserData, 0);
    
    console.log('✅ Usuario administrador creado exitosamente!');
    console.log(`ID: ${newUser.userId}`);
    console.log(`Username: ${newUser.username}`);
    console.log(`Email: ${newUser.email}`);
    console.log(`Nombre completo: ${newUser.fullName}`);
    console.log(`Cargo: ${newUser.position}`);
    console.log(`Tarjeta profesional: ${newUser.professionalCard}`);
    console.log(`Role: ${newUser.role}`);
    console.log(`Activo: ${newUser.isActive}`);
    console.log(`Fecha de creación: ${newUser.dateJoined}`);
    
  } catch (error) {
    console.error('❌ Error al crear el usuario administrador:', error.message);
    if (error.message.includes('already exists')) {
      console.log('El usuario o email ya existe en la base de datos.');
    }
  } finally {
    await app.close();
  }
}

// Ejecutar el script
createAdminUser().catch((error) => {
  console.error('Error fatal:', error);
  process.exit(1);
});
