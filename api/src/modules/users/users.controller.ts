/**
 * Controlador de usuarios
 * 
 * Maneja todos los endpoints CRUD para gestión de usuarios
 * Ruta base: /api/v1/users
 * 
 * Seguridad:
 * - Todos los endpoints protegidos con JWT (PassportJwtAuthGuard)
 * - Todos los endpoints requieren rol ADMIN (RolesGuard + @Roles)
 * 
 * Endpoints disponibles:
 * 
 * GET /api/v1/users
 * - Lista usuarios de forma paginada
 * - Query params: page (default: 1), limit (default: 10)
 * - Retorna: PaginatedResponseDto<UserListDto>
 * 
 * GET /api/v1/users/:id
 * - Obtiene un usuario específico por ID
 * - Retorna: UserDetailDto (todos los campos excepto password)
 * 
 * POST /api/v1/users
 * - Crea un nuevo usuario
 * - Body: CreateUserDto
 * - Retorna: UserDetailDto del usuario creado
 * - Valida unicidad de username y email
 * - Hashea la contraseña automáticamente
 * 
 * PATCH /api/v1/users/:id
 * - Actualiza parcialmente un usuario
 * - Body: UpdateUserDto (campos opcionales)
 * - Retorna: UserDetailDto del usuario actualizado
 * - Valida unicidad de email si se actualiza
 * 
 * DELETE /api/v1/users/:id
 * - Desactiva un usuario (soft delete)
 * - Establece isActive = false
 * - Retorna: mensaje de confirmación
 * 
 * Mensajes en español según requerimientos
 */

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
  Request,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from '../../DTOs/users/create-user.dto';
import { UpdateUserDto } from '../../DTOs/users/update-user.dto';
import { UserListDto } from '../../DTOs/users/user-list.dto';
import { UserDetailDto } from '../../DTOs/users/user-detail.dto';
import { PaginatedResponseDto, PaginationQueryDto } from '../../DTOs/users/pagination-query.dto';
import { PassportJwtAuthGuard } from '../auth/guards/passport-jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../entities/users/usuario.types';
import { USER_ROUTES } from './users.routes';

@Controller(USER_ROUTES.BASE)
@UseGuards(PassportJwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * GET /api/v1/users
   * Lista usuarios de forma paginada
   */
  @Get(USER_ROUTES.GET_ALL)
  async findAll(
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponseDto<UserListDto>> {
    const page = query.page ? Number(query.page) : 1;
    const limit = query.limit ? Number(query.limit) : 10;
    
    return await this.usersService.findAllPaginated(page, limit);
  }

  /**
   * GET /api/v1/users/:id
   * Obtiene un usuario específico
   */
  @Get(USER_ROUTES.GET_BY_ID)
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<UserDetailDto> {
    return await this.usersService.findByIdDetailed(id);
  }

  /**
   * POST /api/v1/users
   * Crea un nuevo usuario
   */
  @Post(USER_ROUTES.CREATE)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createUserDto: CreateUserDto,
    @Request() req: any,
  ): Promise<UserDetailDto> {
    const currentUserId = req.user.userId;
    return await this.usersService.create(createUserDto, currentUserId);
  }

  /**
   * PATCH /api/v1/users/:id
   * Actualiza parcialmente un usuario
   */
  @Patch(USER_ROUTES.UPDATE)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
    @Request() req: any,
  ): Promise<UserDetailDto> {
    const currentUserId = req.user.userId;
    return await this.usersService.update(id, updateUserDto, currentUserId);
  }

  /**
   * DELETE /api/v1/users/:id
   * Desactiva un usuario (soft delete)
   */
  @Delete(USER_ROUTES.DELETE)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
  ): Promise<{ mensaje: string }> {
    const currentUserId = req.user.userId;
    await this.usersService.softDelete(id, currentUserId);
    return { 
      mensaje: 'Usuario desactivado exitosamente'
    };
  }
}
