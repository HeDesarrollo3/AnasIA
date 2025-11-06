/**
 * Controlador de trazabilidad
 * 
 * Maneja todos los endpoints para consulta de trazabilidad del sistema
 * Ruta base: /api/v1/traceability
 * 
 * Seguridad:
 * - Todos los endpoints protegidos con JWT (PassportJwtAuthGuard)
 * - Solo accesible para rol ADMIN (RolesGuard + @Roles)
 * 
 * Endpoints disponibles:
 * 
 * GET /api/v1/traceability
 * - Lista todas las trazabilidades de forma paginada
 * - Query params: page (default: 1), limit (default: 10)
 * - Retorna: PaginatedResponseDto<TraceabilityListDto>
 * 
 * GET /api/v1/traceability/:id
 * - Obtiene el detalle completo de una trazabilidad específica
 * - Retorna: TraceabilityDetailDto con toda la información estructurada
 * 
 * Mensajes en español según requerimientos
 */

import {
  Controller,
  Get,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { TraceabilityService } from './traceability.service';
import { TraceabilityListDto } from '../../DTOs/traceability/traceability-list.dto';
import { TraceabilityDetailDto } from '../../DTOs/traceability/traceability-detail.dto';
import { PaginatedResponseDto, PaginationQueryDto } from '../../DTOs/traceability/pagination-query.dto';
import { PassportJwtAuthGuard } from '../auth/guards/passport-jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../entities/users/usuario.types';
import { TRACEABILITY_ROUTES } from './traceability.routes';

@Controller(TRACEABILITY_ROUTES.BASE)
@UseGuards(PassportJwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class TraceabilityController {
  constructor(private readonly traceabilityService: TraceabilityService) {}

  /**
   * GET /api/v1/traceability
   * Lista todas las trazabilidades de forma paginada
   */
  @Get(TRACEABILITY_ROUTES.GET_ALL)
  async findAll(
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponseDto<TraceabilityListDto>> {
    const page = query.page ? Number(query.page) : 1;
    const limit = query.limit ? Number(query.limit) : 10;
    
    return await this.traceabilityService.findAllPaginated(page, limit);
  }

  /**
   * GET /api/v1/traceability/:id
   * Obtiene el detalle completo de una trazabilidad
   */
  @Get(TRACEABILITY_ROUTES.GET_BY_ID)
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<TraceabilityDetailDto> {
    return await this.traceabilityService.findById(id);
  }
}
