import { Repository } from 'typeorm';
import { BlacklistedToken } from './entities/blacklisted-token.entity';
import { JwtService } from '@nestjs/jwt';
export declare class TokenBlacklistService {
    private blacklistedTokenRepository;
    private jwtService;
    constructor(blacklistedTokenRepository: Repository<BlacklistedToken>, jwtService: JwtService);
    blacklistToken(token: string, tokenType: 'access' | 'refresh', userId: number, reason?: string): Promise<{
        isAlreadyBlacklisted: boolean;
    }>;
    isTokenBlacklisted(token: string): Promise<boolean>;
    cleanupExpiredTokens(): Promise<void>;
}
