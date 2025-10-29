/**
 * Controlador de resultados médicos
 * 
 * Maneja todos los endpoints CRUD para gestión de resultados
 * Ruta base: /api/v1/results
 * 
 * Seguridad:
 * - Todos los endpoints protegidos con JWT (PassportJwtAuthGuard)
 * - Todos los endpoints accesibles para roles ADMIN y ESTANDAR (RolesGuard + @Roles)
 * - ESTANDAR: Solo puede ver/modificar sus propios resultados
 * - ADMIN: Puede ver/modificar todos los resultados
 * 
 * Endpoints disponibles:
 * 
 * GET /api/v1/results
 * - Lista resultados de forma paginada con filtros
 * - Query params: page (default: 1), limit (default: 10), status (opcional)
 * - Retorna: PaginatedResponseDto<ResultListDto>
 * - Incluye datos anidados del paciente
 * 
 * GET /api/v1/results/:id
 * - Obtiene un resultado específico por ID
 * - Retorna: ResultDetailDto (todos los campos + relaciones)
 * - Incluye datos anidados del paciente y usuario
 * 
 * POST /api/v1/results
 * - Crea un nuevo resultado
 * - Body: CreateResultDto
 * - Retorna: ResultDetailDto del resultado creado
 * - Valida existencia de paciente y usuario
 * - dateAndHour se genera automáticamente
 * 
 * PATCH /api/v1/results/:id
 * - Actualiza parcialmente un resultado
 * - Body: UpdateResultDto (solo status y/u observations)
 * - Retorna: ResultDetailDto del resultado actualizado
 * - Solo permite actualizar status y observations
 * 
 * Mensajes en español según requerimientos
 */

import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
  Request,
} from '@nestjs/common';
import { ResultsService } from './results.service';
import { CreateResultDto } from '../DTOs/results/create-result.dto';
import { UpdateResultDto } from '../DTOs/results/update-result.dto';
import { CreateCorrectionDto } from '../DTOs/results/create-correction.dto';
import { CreateBatchResultsDto } from '../DTOs/results/create-batch-results.dto';
import { ResultListDto } from '../DTOs/results/result-list.dto';
import { ResultDetailDto } from '../DTOs/results/result-detail.dto';
import { ResultCreatedDto } from '../DTOs/results/result-created.dto';
import { CorrectionDetailDto } from '../DTOs/results/correction-detail.dto';
import { PaginatedResponseDto, PaginationQueryDto } from '../DTOs/results/pagination-query.dto';
import { PassportJwtAuthGuard } from '../auth/guards/passport-jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../entities/users/usuario.types';
import { RESULT_ROUTES } from './results.routes';

@Controller(RESULT_ROUTES.BASE)
@UseGuards(PassportJwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.ESTANDAR)
export class ResultsController {
  constructor(private readonly resultsService: ResultsService) {}

  /**
   * GET /api/v1/results
   * Lista resultados de forma paginada con filtros
   */
  @Get(RESULT_ROUTES.GET_ALL)
  async findAll(
    @Query() query: PaginationQueryDto,
    @Request() request,
  ): Promise<PaginatedResponseDto<ResultListDto>> {
    const page = query.page ? Number(query.page) : 1;
    const limit = query.limit ? Number(query.limit) : 10;
    const status = query.status;
    const currentUserId = request.user.userId;
    const currentUserRole = request.user.role;
    
    return await this.resultsService.findAllPaginated(
      page,
      limit,
      status,
      currentUserId,
      currentUserRole,
    );
  }

  /**
   * GET /api/v1/results/:id
   * Obtiene un resultado específico
   */
  @Get(RESULT_ROUTES.GET_BY_ID)
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Request() request,
  ): Promise<ResultDetailDto> {
    const currentUserId = request.user.userId;
    const currentUserRole = request.user.role;
    
    return await this.resultsService.findByIdDetailed(id, currentUserId, currentUserRole);
  }

  /**
   * POST /api/v1/results
   * Crea un nuevo resultado
   */
  @Post(RESULT_ROUTES.CREATE)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createResultDto: CreateResultDto,
    @Request() request,
  ): Promise<ResultCreatedDto> {
    const currentUserId = request.user.userId;
    const currentUserRole = request.user.role;
    
    return await this.resultsService.create(createResultDto, currentUserId, currentUserRole);
  }

  /**
   * POST /api/v1/results/batch
   * Crea múltiples resultados en batch
   */
  @Post(RESULT_ROUTES.CREATE_BATCH)
  @HttpCode(HttpStatus.CREATED)
  async createBatch(
    @Body() createBatchDto: CreateBatchResultsDto,
    @Request() request,
  ): Promise<ResultCreatedDto[]> {
    const currentUserId = request.user.userId;
    const currentUserRole = request.user.role;
    
    return await this.resultsService.createBatch(createBatchDto, currentUserId, currentUserRole);
  }

  /**
   * PATCH /api/v1/results/:id
   * Actualiza parcialmente un resultado
   */
  @Patch(RESULT_ROUTES.UPDATE)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateResultDto: UpdateResultDto,
    @Request() request,
  ): Promise<ResultDetailDto> {
    const currentUserId = request.user.userId;
    const currentUserRole = request.user.role;
    
    return await this.resultsService.update(id, updateResultDto, currentUserId, currentUserRole);
  }

  /**
   * POST /api/v1/results/:id/corrections
   * Crea una corrección para un resultado
   */
  @Post(RESULT_ROUTES.CREATE_CORRECTION)
  @HttpCode(HttpStatus.CREATED)
  async createCorrection(
    @Param('id', ParseIntPipe) id: number,
    @Body() createCorrectionDto: CreateCorrectionDto,
    @Request() request,
  ): Promise<CorrectionDetailDto> {
    const currentUserId = request.user.userId;
    const currentUserRole = request.user.role;
    
    return await this.resultsService.createCorrection(id, createCorrectionDto, currentUserId, currentUserRole);
  }

  /**
   * GET /api/v1/results/:id/corrections
   * Obtiene todas las correcciones de un resultado
   */
  @Get(RESULT_ROUTES.GET_CORRECTIONS)
  async getCorrections(
    @Param('id', ParseIntPipe) id: number,
    @Request() request,
  ): Promise<CorrectionDetailDto[]> {
    const currentUserId = request.user.userId;
    const currentUserRole = request.user.role;
    
    return await this.resultsService.getCorrections(id, currentUserId, currentUserRole);
  }

  /**
   * GET /api/v1/results/:id/corrections/latest
   * Obtiene la última corrección de un resultado (la vigente)
   */
  @Get(RESULT_ROUTES.GET_LATEST_CORRECTION)
  async getLatestCorrection(
    @Param('id', ParseIntPipe) id: number,
    @Request() request,
  ): Promise<CorrectionDetailDto> {
    const currentUserId = request.user.userId;
    const currentUserRole = request.user.role;
    
    return await this.resultsService.getLatestCorrection(id, currentUserId, currentUserRole);
  }
}
