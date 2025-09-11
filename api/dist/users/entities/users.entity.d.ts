import { DocumentType, UserRole } from '../usuario.types';
export declare class Usuario {
    id: number;
    username: string;
    password: string;
    first_name: string;
    middle_name?: string;
    last_name: string;
    second_last_name?: string;
    email: string;
    phone_prefix: string;
    phone: string;
    document_type: DocumentType;
    document_number: string;
    role: UserRole;
    is_active: boolean;
    date_joined: Date;
    last_login?: Date;
    toString(): string;
    getFullName(): string;
}
