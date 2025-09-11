import { DocumentType, UserRole } from '../usuario.types';
export interface CreateUserDto {
    username: string;
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    phone_prefix: string;
    phone: string;
    document_type: DocumentType;
    document_number: string;
    middle_name?: string;
    second_last_name?: string;
    role?: UserRole;
}
