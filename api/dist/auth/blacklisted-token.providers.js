"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.blacklistedTokenProviders = void 0;
const blacklisted_token_entity_1 = require("./entities/blacklisted-token.entity");
exports.blacklistedTokenProviders = [
    {
        provide: 'BLACKLISTED_TOKEN_REPOSITORY',
        useFactory: (dataSource) => dataSource.getRepository(blacklisted_token_entity_1.BlacklistedToken),
        inject: ['DATA_SOURCE'],
    },
];
//# sourceMappingURL=blacklisted-token.providers.js.map