"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.databaseProviders = void 0;
const typeorm_1 = require("typeorm");
exports.databaseProviders = [
    {
        provide: 'DATA_SOURCE',
        useFactory: async () => {
            const dataSource = new typeorm_1.DataSource({
                type: 'mssql',
                host: process.env.DB_HOST,
                port: parseInt(process.env.DB_PORT),
                username: process.env.DB_USERNAME,
                password: process.env.DB_PASSWORD,
                database: process.env.DB_NAME,
                entities: [
                    __dirname + '/../**/*.entity{.ts,.js}',
                ],
                synchronize: false,
                logging: ['error', 'warn'],
                options: {
                    encrypt: false,
                    trustServerCertificate: true,
                },
            });
            console.log('DB_HOST:', process.env.DB_HOST);
            console.log('DB_PORT:', process.env.DB_PORT);
            return dataSource.initialize();
        },
    },
];
//# sourceMappingURL=database.providers.js.map