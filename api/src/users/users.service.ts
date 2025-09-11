/**
 * Servicio principal para gestión de usuarios
 * 
 * Funcionalidades principales:
 * - CRUD completo de usuarios (crear, leer, actualizar, eliminar)
 * - Búsquedas específicas por username, email, documento
 * - Validaciones de unicidad para campos únicos
 * - Gestión de contraseñas con hashing seguro
 * - Soft delete y activación de usuarios
 * - Filtros por rol y estado activo
 * - Obtención de perfil optimizada para autenticación
 * 
 * Métodos de búsqueda:
 * - findAll(): Lista todos los usuarios (sin password)
 * - findById(): Busca por ID con validación de existencia
 * - findByUsername(): Busca por nombre de usuario
 * - findByEmail(): Busca por correo electrónico
 * - findByDocumentNumber(): Busca por número de documento
 * - findActiveUsers(): Solo usuarios activos
 * - findUsersByRole(): Filtro por rol específico
 * 
 * Métodos especiales:
 * - getProfile(): Datos de perfil optimizados para frontend
 * - updateLastLogin(): Actualiza timestamp de último login
 * - softDelete()/activate(): Manejo de estado activo/inactivo
 * 
 * Compatibilidad con Auth:
 * - findUserByName(): Formato compatible con AuthService
 * - findUserById(): Formato compatible con AuthService
 */

import { Injectable, Inject, NotFoundException, ConflictException } from '@nestjs/common';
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
}

@Injectable()
export class UsersService {
  constructor(
    @Inject('USUARIO_REPOSITORY')
    private usuarioRepository: Repository<Usuario>,
    private passwordService: PasswordService,
  ) {}

  async findAll(): Promise<Usuario[]> {
    try {
      return await this.usuarioRepository.find({
        select: {
          password: false // Excluir solo la contraseña
        }
      });
    } catch (error) {
      console.error('Error fetching all users:', error);
      throw error;
    }
  }

  async findById(id: number): Promise<Usuario> {
    try {
      const user = await this.usuarioRepository.findOne({
        where: { id }
      });
      
      if (!user) {
        throw new NotFoundException(`User with ID ${id} not found`);
      }
      
      return user;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error finding user by ID:', error);
      throw error;
    }
  }

  async findByUsername(username: string): Promise<Usuario | null> {
    try {
      return await this.usuarioRepository.findOne({
        where: { username }
      });
    } catch (error) {
      console.error('Error finding user by username:', error);
      throw error;
    }
  }

  async findByEmail(email: string): Promise<Usuario | null> {
    try {
      return await this.usuarioRepository.findOne({
        where: { email }
      });
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw error;
    }
  }

  async findByDocumentNumber(document_number: string): Promise<Usuario | null> {
    try {
      return await this.usuarioRepository.findOne({
        where: { document_number }
      });
    } catch (error) {
      console.error('Error finding user by document number:', error);
      throw error;
    }
  }

  async create(userData: CreateUserDto): Promise<Usuario> {
    try {
      // Check if username already exists
      const existingUserByUsername = await this.findByUsername(userData.username);
      if (existingUserByUsername) {
        throw new ConflictException('Username already exists');
      }

      // Check if email already exists
      const existingUserByEmail = await this.findByEmail(userData.email);
      if (existingUserByEmail) {
        throw new ConflictException('Email already exists');
      }

      // Check if document number already exists
      const existingUserByDocument = await this.findByDocumentNumber(userData.document_number);
      if (existingUserByDocument) {
        throw new ConflictException('Document number already exists');
      }

      // Hash the password before saving
      const hashedPassword = await this.passwordService.hashPassword(userData.password);

      const newUser = this.usuarioRepository.create({
        ...userData,
        password: hashedPassword,
        role: userData.role || UserRole.ESTANDAR,
      });

      return await this.usuarioRepository.save(newUser);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async update(id: number, updateData: UpdateUserDto): Promise<Usuario> {
    try {
      const user = await this.findById(id);
      
      // Update only provided fields
      Object.assign(user, updateData);
      
      return await this.usuarioRepository.save(user);
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const user = await this.findById(id);
      await this.usuarioRepository.remove(user);
    } catch (error) {
      console.error('Error removing user:', error);
      throw error;
    }
  }

  async softDelete(id: number): Promise<Usuario> {
    try {
      const user = await this.findById(id);
      user.is_active = false;
      return await this.usuarioRepository.save(user);
    } catch (error) {
      console.error('Error soft deleting user:', error);
      throw error;
    }
  }

  async activate(id: number): Promise<Usuario> {
    try {
      const user = await this.findById(id);
      user.is_active = true;
      return await this.usuarioRepository.save(user);
    } catch (error) {
      console.error('Error activating user:', error);
      throw error;
    }
  }

  async updateLastLogin(id: number): Promise<void> {
    try {
      await this.usuarioRepository.update(id, { 
        last_login: new Date() 
      });
    } catch (error) {
      console.error('Error updating last login:', error);
      throw error;
    }
  }

  // Methods for auth service compatibility
  async findUserByName(username: string): Promise<User | undefined> {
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
    } catch (error) {
      console.error('Error finding user by name:', error);
      return undefined;
    }
  }

  async findUserById(userId: number): Promise<User | undefined> {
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
    } catch (error) {
      console.error('Error finding user by ID:', error);
      return undefined;
    }
  }

  async findActiveUsers(): Promise<Usuario[]> {
    try {
      return await this.usuarioRepository.find({
        where: { is_active: true },
        select: {
          password: false // Excluir solo la contraseña
        }
      });
    } catch (error) {
      console.error('Error finding active users:', error);
      throw error;
    }
  }

  async findUsersByRole(role: UserRole): Promise<Usuario[]> {
    try {
      return await this.usuarioRepository.find({
        where: { role },
        select: {
          password: false // Excluir solo la contraseña
        }
      });
    } catch (error) {
      console.error('Error finding users by role:', error);
      throw error;
    }
  }

  async getProfile(userId: number): Promise<{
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
  }> {
    try {
      const usuario = await this.usuarioRepository.findOne({
        where: { id: userId }
      });

      if (!usuario) {
        throw new NotFoundException('Usuario no encontrado');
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
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error obteniendo el perfil del usuario:', error);
      throw error;
    }
  }
}