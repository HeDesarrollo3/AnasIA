"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenBlacklistService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const jwt_1 = require("@nestjs/jwt");
let TokenBlacklistService = class TokenBlacklistService {
    blacklistedTokenRepository;
    jwtService;
    constructor(blacklistedTokenRepository, jwtService) {
        this.blacklistedTokenRepository = blacklistedTokenRepository;
        this.jwtService = jwtService;
    }
    async blacklistToken(token, tokenType, userId, reason) {
        const existingCount = await this.blacklistedTokenRepository.count({
            where: { token }
        });
        if (existingCount > 0) {
            return { isAlreadyBlacklisted: true };
        }
        try {
            const decoded = this.jwtService.decode(token);
            const expiresAt = new Date(decoded.exp * 1000);
            const blacklistedToken = this.blacklistedTokenRepository.create({
                token,
                token_type: tokenType,
                user_id: userId,
                expires_at: expiresAt,
                reason,
            });
            await this.blacklistedTokenRepository.save(blacklistedToken);
            return { isAlreadyBlacklisted: false };
        }
        catch (error) {
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 7);
            const blacklistedToken = this.blacklistedTokenRepository.create({
                token,
                token_type: tokenType,
                user_id: userId,
                expires_at: expiresAt,
                reason,
            });
            await this.blacklistedTokenRepository.save(blacklistedToken);
            return { isAlreadyBlacklisted: false };
        }
    }
    async isTokenBlacklisted(token) {
        const count = await this.blacklistedTokenRepository.count({
            where: { token }
        });
        return count > 0;
    }
    async cleanupExpiredTokens() {
        await this.blacklistedTokenRepository.delete({
            expires_at: (0, typeorm_1.LessThan)(new Date()),
        });
    }
};
exports.TokenBlacklistService = TokenBlacklistService;
exports.TokenBlacklistService = TokenBlacklistService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)('BLACKLISTED_TOKEN_REPOSITORY')),
    __metadata("design:paramtypes", [typeorm_1.Repository,
        jwt_1.JwtService])
], TokenBlacklistService);
//# sourceMappingURL=token-blacklist.service.js.map