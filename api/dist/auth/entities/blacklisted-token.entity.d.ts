export declare class BlacklistedToken {
    id: number;
    token: string;
    token_type: 'access' | 'refresh';
    user_id: number;
    expires_at: Date;
    blacklisted_at: Date;
    reason?: string;
}
