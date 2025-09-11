import { DataSource } from 'typeorm';
import { BlacklistedToken } from './entities/blacklisted-token.entity';
export declare const blacklistedTokenProviders: {
    provide: string;
    useFactory: (dataSource: DataSource) => import("typeorm").Repository<BlacklistedToken>;
    inject: string[];
}[];
