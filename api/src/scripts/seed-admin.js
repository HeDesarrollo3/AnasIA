/**
 * Script de ejecución para crear usuario administrador
 * 
 * Funcionalidades:
 * - Wrapper JavaScript para ejecutar script TypeScript
 * - Manejo de errores durante la ejecución
 * - Configuración del directorio de trabajo
 * 
 * Uso:
 * - Comando: npm run seed:admin
 * - Ejecuta: ts-node con el script create-admin-user.ts
 * - Ideal para configuración inicial de la aplicación
 * 
 * Características:
 * - Cambia al directorio del proyecto automáticamente
 * - Usa ts-node para ejecutar TypeScript directamente
 * - Manejo de errores con códigos de salida apropiados
 * - Output directo al terminal (stdio: 'inherit')
 */

/**
 * Script para crear usuario administrador directamente desde la terminal
 * Uso: npm run seed:admin
 */

const { execSync } = require('child_process');
const path = require('path');

try {
  console.log('🚀 Iniciando creación del usuario administrador...');
  
  // Cambiar al directorio del proyecto
  process.chdir(path.dirname(__filename) + '/../..');
  
  // Ejecutar el script TypeScript
  execSync('ts-node -r tsconfig-paths/register src/scripts/create-admin-user.ts', {
    stdio: 'inherit'
  });
  
} catch (error) {
  console.error('❌ Error ejecutando el script:', error.message);
  process.exit(1);
}


// cd "c:\Users\maria\Documents\Universidad\Nest.js\API\api" ; npm run seed:admin