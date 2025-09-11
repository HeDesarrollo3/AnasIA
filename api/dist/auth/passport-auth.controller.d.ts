import { AuthService } from './auth.service';
import { LogoutDto } from './dto/logout.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { UsersService } from '../users/users.service';
export declare class PassportAuthController {
    private authService;
    private usersService;
    constructor(authService: AuthService, usersService: UsersService);
    login(request: any): Promise<{
        refresh: string;
        access: string;
    }>;
    refreshToken(body: RefreshTokenDto): Promise<{
        access: string;
    }>;
    logout(body: LogoutDto, request: any): Promise<{
        exito: boolean;
        mensaje: string;
    }>;
    getUserProfile(request: any): Promise<{
        exito: boolean;
        usuario: {
            id: number;
            username: string;
            email: string;
            first_name: string;
            middle_name?: string;
            last_name: string;
            second_last_name?: string;
            document_type: import("../users/usuario.types").DocumentType;
            document_number: string;
            phone_prefix: string;
            phone: string;
            role: import("../users/usuario.types").UserRole;
            date_joined: Date;
            is_active: boolean;
        };
        error?: undefined;
        detalle?: undefined;
    } | {
        exito: boolean;
        error: string;
        detalle: any;
        usuario?: undefined;
    }>;
}
