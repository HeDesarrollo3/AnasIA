"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("../app.module");
const users_service_1 = require("../users/users.service");
const usuario_types_1 = require("../users/usuario.types");
async function createAdminUser() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const usersService = app.get(users_service_1.UsersService);
    try {
        const adminUserData = {
            username: 'marian20',
            email: 'marian20@unab.edu.co',
            password: 'Hola12345678',
            first_name: 'Maria',
            middle_name: 'Andrea',
            last_name: 'Pongutá',
            second_last_name: 'Rico',
            document_type: usuario_types_1.DocumentType.CEDULA,
            document_number: '1005363326',
            phone_prefix: '+57',
            phone: '3054552246',
            role: usuario_types_1.UserRole.ADMIN,
        };
        console.log('Creando usuario administrador...');
        const existingUser = await usersService.findByUsername(adminUserData.username);
        if (existingUser) {
            console.log('El usuario administrador ya existe.');
            console.log(`Usuario: ${existingUser.username}`);
            console.log(`Email: ${existingUser.email}`);
            console.log(`Role: ${existingUser.role}`);
            await app.close();
            return;
        }
        const newUser = await usersService.create(adminUserData);
        console.log('✅ Usuario administrador creado exitosamente!');
        console.log(`ID: ${newUser.id}`);
        console.log(`Username: ${newUser.username}`);
        console.log(`Email: ${newUser.email}`);
        console.log(`Nombre completo: ${newUser.getFullName()}`);
        console.log(`Documento: ${newUser.document_type} ${newUser.document_number}`);
        console.log(`Teléfono: ${newUser.phone_prefix}${newUser.phone}`);
        console.log(`Role: ${newUser.role}`);
        console.log(`Activo: ${newUser.is_active}`);
        console.log(`Fecha de creación: ${newUser.date_joined}`);
    }
    catch (error) {
        console.error('❌ Error al crear el usuario administrador:', error.message);
        if (error.message.includes('already exists')) {
            console.log('El usuario, email o número de documento ya existe en la base de datos.');
        }
    }
    finally {
        await app.close();
    }
}
createAdminUser().catch((error) => {
    console.error('Error fatal:', error);
    process.exit(1);
});
//# sourceMappingURL=create-admin-user.js.map