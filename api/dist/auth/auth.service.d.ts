import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { PasswordService } from './password.service';
import { TokenBlacklistService } from './token-blacklist.service';
type AuthInput = {
    username: string;
    password: string;
};
type SignInData = {
    userId: number;
    username: string;
};
type AuthResult = {
    refresh: string;
    access: string;
};
export declare class AuthService {
    private usersService;
    private jwtService;
    private passwordService;
    private tokenBlacklistService;
    constructor(usersService: UsersService, jwtService: JwtService, passwordService: PasswordService, tokenBlacklistService: TokenBlacklistService);
    authenticate(input: AuthInput): Promise<AuthResult>;
    validateUser(input: AuthInput): Promise<SignInData | null>;
    signIn(user: SignInData): Promise<AuthResult>;
    refreshAccessToken(refreshToken: string): Promise<{
        access: string;
    }>;
    logout(refreshToken: string, userId: number): Promise<{
        message: string;
    }>;
}
export {};
