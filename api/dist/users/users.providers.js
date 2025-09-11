"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usuarioProviders = void 0;
const users_entity_1 = require("./entities/users.entity");
exports.usuarioProviders = [
    {
        provide: 'USUARIO_REPOSITORY',
        useFactory: (dataSource) => dataSource.getRepository(users_entity_1.Usuario),
        inject: ['DATA_SOURCE'],
    },
];
//# sourceMappingURL=users.providers.js.map