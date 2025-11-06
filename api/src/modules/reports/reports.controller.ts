/**
 * Controlador de Reportes Médicos
 * 
 * Maneja todos los endpoints para consulta de reportes médicos finalizados
 * Ruta base: /api/v1/reports
 * 
 * Seguridad:
 * - Todos los endpoints protegidos con JWT
 * - Todos los endpoints accesibles para roles ADMIN y ESTANDAR
 * - Todos los usuarios pueden ver todos los reportes
 * 
 * Endpoints disponibles:
 * 
 * GET /api/v1/reports/search
 * - Busca reportes médicos por nombre o documento del paciente
 * - Query params: patientName, patientDocument, page, limit
 * - Solo retorna resultados con estado VERIFIED o CORRECTED
 * 
 * GET /api/v1/reports/:id
 * - Obtiene el detalle completo de un reporte por su ID
 * - Incluye todas las imágenes y datos necesarios para el modal "Ver Reporte"
 */

import {
  Controller,
  Get,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportSearchQueryDto } from '../../DTOs/reports/report-search-query.dto';
import { ReportListDto } from '../../DTOs/reports/report-list.dto';
import { ReportDetailDto } from '../../DTOs/reports/report-detail.dto';
import { ReportSearchResponseDto } from '../../DTOs/reports/report-search-response.dto';
import { PassportJwtAuthGuard } from '../auth/guards/passport-jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../entities/users/usuario.types';
import { REPORT_ROUTES } from './reports.routes';

@Controller(REPORT_ROUTES.BASE)
@UseGuards(PassportJwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.ESTANDAR)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  /**
   * GET /api/v1/reports/search
   * 
   * Busca reportes médicos por nombre o documento del paciente
   * Solo retorna resultados finalizados (VERIFIED o CORRECTED)
   */
  @Get(REPORT_ROUTES.SEARCH)
  async searchReports(
    @Request() request,
    @Query() query: ReportSearchQueryDto,
  ): Promise<ReportSearchResponseDto<ReportListDto>> {
    const userId = request.user?.userId;
    const userRole = request.user?.role as UserRole;

    return this.reportsService.searchReports(query, userId, userRole);
  }

  /**
   * GET /api/v1/reports/:id
   * 
   * Obtiene el detalle completo de un reporte médico
   * Incluye todas las predicciones, correcciones, imágenes y datos del médico responsable
   */
  @Get(REPORT_ROUTES.GET_BY_ID)
  async getReportById(
    @Request() request,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ReportDetailDto> {
    const userId = request.user?.userId;
    const userRole = request.user?.role as UserRole;

    return this.reportsService.getReportById(id, userId, userRole);
  }
}
