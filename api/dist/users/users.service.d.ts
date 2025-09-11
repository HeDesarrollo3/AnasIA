import { Repository } from 'typeorm';
import { Usuario } from './entities/users.entity';
import { DocumentType, UserRole } from './usuario.types';
import { PasswordService } from '../auth/password.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
export type User = {
    userId: number;
    username: string;
    password: string;
};
export declare class UsersService {
    private usuarioRepository;
    private passwordService;
    constructor(usuarioRepository: Repository<Usuario>, passwordService: PasswordService);
    findAll(): Promise<Usuario[]>;
    findById(id: number): Promise<Usuario>;
    findByUsername(username: string): Promise<Usuario | null>;
    findByEmail(email: string): Promise<Usuario | null>;
    findByDocumentNumber(document_number: string): Promise<Usuario | null>;
    create(userData: CreateUserDto): Promise<Usuario>;
    update(id: number, updateData: UpdateUserDto): Promise<Usuario>;
    remove(id: number): Promise<void>;
    softDelete(id: number): Promise<Usuario>;
    activate(id: number): Promise<Usuario>;
    updateLastLogin(id: number): Promise<void>;
    findUserByName(username: string): Promise<User | undefined>;
    findUserById(userId: number): Promise<User | undefined>;
    findActiveUsers(): Promise<Usuario[]>;
    findUsersByRole(role: UserRole): Promise<Usuario[]>;
    getProfile(userId: number): Promise<{
        id: number;
        username: string;
        email: string;
        first_name: string;
        middle_name?: string;
        last_name: string;
        second_last_name?: string;
        document_type: DocumentType;
        document_number: string;
        phone_prefix: string;
        phone: string;
        role: UserRole;
        date_joined: Date;
        is_active: boolean;
    }>;
}
