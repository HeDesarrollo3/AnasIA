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
import { User } from '../entities/users/users.entity';
import { UserRole } from '../entities/users/usuario.types';
import { PasswordService } from '../auth/password.service';
import { TraceabilityService } from '../traceability/traceability.service';
import { EntityType } from '../entities/traceabilities/traceability.types';
import { CreateUserDto } from '../DTOs/users/create-user.dto';
import { UpdateUserDto } from '../DTOs/users/update-user.dto';
import { UserListDto } from '../DTOs/users/user-list.dto';
import { UserDetailDto } from '../DTOs/users/user-detail.dto';
import { PaginatedResponseDto } from '../DTOs/users/pagination-query.dto';

export type UserAuth = {
    userId: number;
    username: string;
    password: string;
}

@Injectable()
export class UsersService {
  constructor(
    @Inject('USER_REPOSITORY')
    private userRepository: Repository<User>,
    private passwordService: PasswordService,
    private traceabilityService: TraceabilityService,
  ) {}

  async findAll(): Promise<User[]> {
    try {
      return await this.userRepository.find({
        select: {
          password: false // Excluir solo la contraseña
        }
      });
    } catch (error) {
      console.error('Error fetching all users:', error);
      throw error;
    }
  }

  async findAllPaginated(page: number = 1, limit: number = 10): Promise<PaginatedResponseDto<UserListDto>> {
    try {
      // Validar y establecer valores por defecto
      const currentPage = Math.max(1, page);
      const itemsPerPage = Math.min(Math.max(1, limit), 100); // Máximo 100 items por página
      const skip = (currentPage - 1) * itemsPerPage;

      // Obtener usuarios paginados y total
      const [users, total] = await this.userRepository.findAndCount({
        select: {
          userId: true,
          username: true,
          fullName: true,
          email: true,
          position: true,
          role: true,
          lastLogin: true,
        },
        skip,
        take: itemsPerPage,
        order: {
          dateJoined: 'DESC', // Ordenar por fecha de registro, más recientes primero
        },
      });

      // Mapear a DTO
      const data: UserListDto[] = users.map(user => ({
        userId: user.userId,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        position: user.position,
        role: user.role,
        lastLogin: user.lastLogin,
      }));

      return {
        data,
        total,
        page: currentPage,
        limit: itemsPerPage,
        totalPages: Math.ceil(total / itemsPerPage),
      };
    } catch (error) {
      console.error('Error fetching paginated users:', error);
      throw error;
    }
  }

  async findById(id: number): Promise<User> {
    try {
      const user = await this.userRepository.findOne({
        where: { userId: id }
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

  async findByIdDetailed(id: number): Promise<UserDetailDto> {
    try {
      const user = await this.userRepository.findOne({
        where: { userId: id },
        select: {
          userId: true,
          username: true,
          fullName: true,
          email: true,
          position: true,
          professionalCard: true,
          role: true,
          isActive: true,
          dateJoined: true,
          lastLogin: true,
        },
      });
      
      if (!user) {
        throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
      }
      
      return {
        userId: user.userId,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        position: user.position,
        professionalCard: user.professionalCard,
        role: user.role,
        isActive: user.isActive,
        dateJoined: user.dateJoined,
        lastLogin: user.lastLogin,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error finding user by ID:', error);
      throw error;
    }
  }

  async findByUsername(username: string): Promise<User | null> {
    try {
      return await this.userRepository.findOne({
        where: { username }
      });
    } catch (error) {
      console.error('Error finding user by username:', error);
      throw error;
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    try {
      return await this.userRepository.findOne({
        where: { email }
      });
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw error;
    }
  }

  async create(userData: CreateUserDto, createdByUserId: number): Promise<UserDetailDto> {
    try {
      // Check if username already exists
      const existingUserByUsername = await this.findByUsername(userData.username);
      if (existingUserByUsername) {
        throw new ConflictException('El nombre de usuario ya existe');
      }

      // Check if email already exists
      const existingUserByEmail = await this.findByEmail(userData.email);
      if (existingUserByEmail) {
        throw new ConflictException('El correo electrónico ya existe');
      }

      // Hash the password before saving
      const hashedPassword = await this.passwordService.hashPassword(userData.password);

      const newUser = this.userRepository.create({
        ...userData,
        password: hashedPassword,
        role: userData.role || UserRole.ESTANDAR,
      });

      const savedUser = await this.userRepository.save(newUser);

      // Registrar trazabilidad
      await this.traceabilityService.logCreate(
        EntityType.USER,
        savedUser.userId,
        createdByUserId,
        {
          username: savedUser.username,
          fullName: savedUser.fullName,
          email: savedUser.email,
          role: savedUser.role,
        },
      );

      // Retornar DTO sin la contraseña
      return {
        userId: savedUser.userId,
        username: savedUser.username,
        fullName: savedUser.fullName,
        email: savedUser.email,
        position: savedUser.position,
        professionalCard: savedUser.professionalCard,
        role: savedUser.role,
        isActive: savedUser.isActive,
        dateJoined: savedUser.dateJoined,
        lastLogin: savedUser.lastLogin,
      };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async update(id: number, updateData: UpdateUserDto, updatedByUserId: number): Promise<UserDetailDto> {
    try {
      const user = await this.findById(id);
      
      // Guardar solo los valores anteriores de los campos que se van a actualizar
      const previousData: Record<string, any> = {};
      for (const key of Object.keys(updateData)) {
        // Solo incluir si el campo tiene un valor definido en updateData
        if (updateData[key] !== undefined && key in user) {
          previousData[key] = user[key];
        }
      }
      
      // Si se está actualizando el email, verificar que no exista
      if (updateData.email && updateData.email !== user.email) {
        const existingUserByEmail = await this.findByEmail(updateData.email);
        if (existingUserByEmail) {
          throw new ConflictException('El correo electrónico ya existe');
        }
      }
      
      // Update only provided fields
      Object.assign(user, updateData);
      
      const updatedUser = await this.userRepository.save(user);

      // Registrar trazabilidad (solo registrará campos que realmente cambiaron)
      await this.traceabilityService.logUpdate(
        EntityType.USER,
        updatedUser.userId,
        updatedByUserId,
        previousData,
        updateData,
      );

      // Retornar DTO sin la contraseña
      return {
        userId: updatedUser.userId,
        username: updatedUser.username,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        position: updatedUser.position,
        professionalCard: updatedUser.professionalCard,
        role: updatedUser.role,
        isActive: updatedUser.isActive,
        dateJoined: updatedUser.dateJoined,
        lastLogin: updatedUser.lastLogin,
      };
    } catch (error) {
      if (error instanceof ConflictException || error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error updating user:', error);
      throw error;
    }
  }

  async remove(id: number, deletedByUserId: number): Promise<void> {
    try {
      const user = await this.findById(id);
      
      // Guardar datos para trazabilidad antes de eliminar
      const userData = {
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      };
      
      await this.userRepository.remove(user);

      // Registrar trazabilidad
      await this.traceabilityService.logDelete(
        EntityType.USER,
        id,
        deletedByUserId,
        userData,
      );
    } catch (error) {
      console.error('Error removing user:', error);
      throw error;
    }
  }

  async softDelete(id: number, deletedByUserId: number): Promise<User> {
    try {
      const user = await this.findById(id);
      
      // Guardar datos para trazabilidad
      const userData = {
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      };
      
      user.isActive = false;
      const updatedUser = await this.userRepository.save(user);

      // Registrar trazabilidad como soft delete (desactivación)
      await this.traceabilityService.logUpdate(
        EntityType.USER,
        id,
        deletedByUserId,
        { isActive: true },
        { isActive: false },
      );

      return updatedUser;
    } catch (error) {
      console.error('Error soft deleting user:', error);
      throw error;
    }
  }

  async activate(id: number): Promise<User> {
    try {
      const user = await this.findById(id);
      user.isActive = true;
      return await this.userRepository.save(user);
    } catch (error) {
      console.error('Error activating user:', error);
      throw error;
    }
  }

  async updateLastLogin(id: number): Promise<void> {
    try {
      // Usar save en lugar de update para que TypeORM maneje correctamente la zona horaria
      const user = await this.userRepository.findOne({ where: { userId: id } });
      if (user) {
        user.lastLogin = new Date();
        await this.userRepository.save(user);
      }
    } catch (error) {
      console.error('Error updating last login:', error);
      throw error;
    }
  }

  // Methods for auth service compatibility
  async findUserByName(username: string): Promise<UserAuth | undefined> {
    try {
      const user = await this.userRepository.findOne({
        where: { username }
      });

      if (!user) {
        return undefined;
      }

      return {
        userId: user.userId,
        username: user.username,
        password: user.password,
      };
    } catch (error) {
      console.error('Error finding user by name:', error);
      return undefined;
    }
  }

  async findUserById(userId: number): Promise<UserAuth | undefined> {
    try {
      const user = await this.userRepository.findOne({
        where: { userId }
      });

      if (!user) {
        return undefined;
      }

      return {
        userId: user.userId,
        username: user.username,
        password: user.password,
      };
    } catch (error) {
      console.error('Error finding user by ID:', error);
      return undefined;
    }
  }

  async findActiveUsers(): Promise<User[]> {
    try {
      return await this.userRepository.find({
        where: { isActive: true },
        select: {
          password: false // Excluir solo la contraseña
        }
      });
    } catch (error) {
      console.error('Error finding active users:', error);
      throw error;
    }
  }

  async findUsersByRole(role: UserRole): Promise<User[]> {
    try {
      return await this.userRepository.find({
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
    userId: number;
    username: string;
    email: string;
    fullName: string;
    position: string;
    professionalCard: string;
    role: UserRole;
    dateJoined: Date;
    isActive: boolean;
  }> {
    try {
      const user = await this.userRepository.findOne({
        where: { userId }
      });

      if (!user) {
        throw new NotFoundException('Usuario no encontrado');
      }

      return {
        userId: user.userId,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        position: user.position,
        professionalCard: user.professionalCard,
        role: user.role,
        dateJoined: user.dateJoined,
        isActive: user.isActive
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