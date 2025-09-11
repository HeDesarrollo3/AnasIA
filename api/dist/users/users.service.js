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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const usuario_types_1 = require("./usuario.types");
const password_service_1 = require("../auth/password.service");
let UsersService = class UsersService {
    usuarioRepository;
    passwordService;
    constructor(usuarioRepository, passwordService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordService = passwordService;
    }
    async findAll() {
        try {
            return await this.usuarioRepository.find({
                select: {
                    password: false
                }
            });
        }
        catch (error) {
            console.error('Error fetching all users:', error);
            throw error;
        }
    }
    async findById(id) {
        try {
            const user = await this.usuarioRepository.findOne({
                where: { id }
            });
            if (!user) {
                throw new common_1.NotFoundException(`User with ID ${id} not found`);
            }
            return user;
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException) {
                throw error;
            }
            console.error('Error finding user by ID:', error);
            throw error;
        }
    }
    async findByUsername(username) {
        try {
            return await this.usuarioRepository.findOne({
                where: { username }
            });
        }
        catch (error) {
            console.error('Error finding user by username:', error);
            throw error;
        }
    }
    async findByEmail(email) {
        try {
            return await this.usuarioRepository.findOne({
                where: { email }
            });
        }
        catch (error) {
            console.error('Error finding user by email:', error);
            throw error;
        }
    }
    async findByDocumentNumber(document_number) {
        try {
            return await this.usuarioRepository.findOne({
                where: { document_number }
            });
        }
        catch (error) {
            console.error('Error finding user by document number:', error);
            throw error;
        }
    }
    async create(userData) {
        try {
            const existingUserByUsername = await this.findByUsername(userData.username);
            if (existingUserByUsername) {
                throw new common_1.ConflictException('Username already exists');
            }
            const existingUserByEmail = await this.findByEmail(userData.email);
            if (existingUserByEmail) {
                throw new common_1.ConflictException('Email already exists');
            }
            const existingUserByDocument = await this.findByDocumentNumber(userData.document_number);
            if (existingUserByDocument) {
                throw new common_1.ConflictException('Document number already exists');
            }
            const hashedPassword = await this.passwordService.hashPassword(userData.password);
            const newUser = this.usuarioRepository.create({
                ...userData,
                password: hashedPassword,
                role: userData.role || usuario_types_1.UserRole.ESTANDAR,
            });
            return await this.usuarioRepository.save(newUser);
        }
        catch (error) {
            if (error instanceof common_1.ConflictException) {
                throw error;
            }
            console.error('Error creating user:', error);
            throw error;
        }
    }
    async update(id, updateData) {
        try {
            const user = await this.findById(id);
            Object.assign(user, updateData);
            return await this.usuarioRepository.save(user);
        }
        catch (error) {
            console.error('Error updating user:', error);
            throw error;
        }
    }
    async remove(id) {
        try {
            const user = await this.findById(id);
            await this.usuarioRepository.remove(user);
        }
        catch (error) {
            console.error('Error removing user:', error);
            throw error;
        }
    }
    async softDelete(id) {
        try {
            const user = await this.findById(id);
            user.is_active = false;
            return await this.usuarioRepository.save(user);
        }
        catch (error) {
            console.error('Error soft deleting user:', error);
            throw error;
        }
    }
    async activate(id) {
        try {
            const user = await this.findById(id);
            user.is_active = true;
            return await this.usuarioRepository.save(user);
        }
        catch (error) {
            console.error('Error activating user:', error);
            throw error;
        }
    }
    async updateLastLogin(id) {
        try {
            await this.usuarioRepository.update(id, {
                last_login: new Date()
            });
        }
        catch (error) {
            console.error('Error updating last login:', error);
            throw error;
        }
    }
    async findUserByName(username) {
        try {
            const usuario = await this.usuarioRepository.findOne({
                where: { username }
            });
            if (!usuario) {
                return undefined;
            }
            return {
                userId: usuario.id,
                username: usuario.username,
                password: usuario.password,
            };
        }
        catch (error) {
            console.error('Error finding user by name:', error);
            return undefined;
        }
    }
    async findUserById(userId) {
        try {
            const usuario = await this.usuarioRepository.findOne({
                where: { id: userId }
            });
            if (!usuario) {
                return undefined;
            }
            return {
                userId: usuario.id,
                username: usuario.username,
                password: usuario.password,
            };
        }
        catch (error) {
            console.error('Error finding user by ID:', error);
            return undefined;
        }
    }
    async findActiveUsers() {
        try {
            return await this.usuarioRepository.find({
                where: { is_active: true },
                select: {
                    password: false
                }
            });
        }
        catch (error) {
            console.error('Error finding active users:', error);
            throw error;
        }
    }
    async findUsersByRole(role) {
        try {
            return await this.usuarioRepository.find({
                where: { role },
                select: {
                    password: false
                }
            });
        }
        catch (error) {
            console.error('Error finding users by role:', error);
            throw error;
        }
    }
    async getProfile(userId) {
        try {
            const usuario = await this.usuarioRepository.findOne({
                where: { id: userId }
            });
            if (!usuario) {
                throw new common_1.NotFoundException('Usuario no encontrado');
            }
            return {
                id: usuario.id,
                username: usuario.username,
                email: usuario.email,
                first_name: usuario.first_name,
                middle_name: usuario.middle_name,
                last_name: usuario.last_name,
                second_last_name: usuario.second_last_name,
                document_type: usuario.document_type,
                document_number: usuario.document_number,
                phone_prefix: usuario.phone_prefix,
                phone: usuario.phone,
                role: usuario.role,
                date_joined: usuario.date_joined,
                is_active: usuario.is_active
            };
        }
        catch (error) {
            if (error instanceof common_1.NotFoundException) {
                throw error;
            }
            console.error('Error obteniendo el perfil del usuario:', error);
            throw error;
        }
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)('USUARIO_REPOSITORY')),
    __metadata("design:paramtypes", [typeorm_1.Repository,
        password_service_1.PasswordService])
], UsersService);
//# sourceMappingURL=users.service.js.map