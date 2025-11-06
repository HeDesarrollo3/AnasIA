/**
 * Wrapper para ejecutar el script de creación de usuario administrador
 * Uso: npm run seed:admin
 */
const { execSync } = require('child_process');
const path = require('path');

try {
  console.log('Iniciando creación del usuario administrador...');
  
  // Cambiar al directorio raíz del proyecto API
  process.chdir(path.dirname(__filename) + '/../..');
  
  // Ejecutar el script TypeScript con ts-node
  execSync('ts-node -r tsconfig-paths/register src/scripts/create-admin-user.ts', {
    stdio: 'inherit' // Mostrar output directamente en la consola
  });
  
} catch (error) {
  console.error('Error ejecutando el script:', error.message);
  process.exit(1);
}