import { UserRole } from '../usuario.types';
export interface UpdateUserDto {
    first_name?: string;
    last_name?: string;
    email?: string;
    phone_prefix?: string;
    phone?: string;
    middle_name?: string;
    second_last_name?: string;
    role?: UserRole;
    is_active?: boolean;
}
