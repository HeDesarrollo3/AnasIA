/**
 * Controlador de pacientes
 * 
 * Maneja todos los endpoints CRUD para gestión de pacientes
 * Ruta base: /api/v1/patients
 * 
 * Seguridad:
 * - Todos los endpoints protegidos con JWT (PassportJwtAuthGuard)
 * - Todos los endpoints accesibles para roles ADMIN y ESTANDAR (RolesGuard + @Roles)
 * 
 * Endpoints disponibles:
 * 
 * GET /api/v1/patients
 * - Lista pacientes de forma paginada
 * - Query params: page (default: 1), limit (default: 10)
 * - Retorna: PaginatedResponseDto<PatientListDto>
 * 
 * GET /api/v1/patients/document?documentType=CC&documentNumber=1234567890
 * - Busca un paciente por tipo y número de documento
 * - Query params: documentType (CC|TI|CE|PA|RC), documentNumber (5-20 chars)
 * - Retorna: PatientDetailDto si existe, 404 si no existe
 * - Retorna: 400 si los parámetros son inválidos
 * 
 * GET /api/v1/patients/:id
 * - Obtiene un paciente específico por ID
 * - Retorna: PatientDetailDto (todos los campos)
 * 
 * POST /api/v1/patients
 * - Crea un nuevo paciente
 * - Body: CreatePatientDto
 * - Retorna: PatientDetailDto del paciente creado
 * - Valida unicidad de documentType + documentNumber
 * 
 * PATCH /api/v1/patients/:id
 * - Actualiza parcialmente un paciente
 * - Body: UpdatePatientDto (campos opcionales)
 * - Retorna: PatientDetailDto del paciente actualizado
 * - Valida unicidad de documento si se actualiza
 * 
 * DELETE /api/v1/patients/:id
 * - Elimina un paciente físicamente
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
import { PatientsService } from './patients.service';
import { CreatePatientDto } from '../../DTOs/patients/create-patient.dto';
import { UpdatePatientDto } from '../../DTOs/patients/update-patient.dto';
import { PatientListDto } from '../../DTOs/patients/patient-list.dto';
import { PatientDetailDto } from '../../DTOs/patients/patient-detail.dto';
import { PaginatedResponseDto, PaginationQueryDto } from '../../DTOs/patients/pagination-query.dto';
import { SearchByDocumentDto } from '../../DTOs/patients/search-by-document.dto';
import { PassportJwtAuthGuard } from '../auth/guards/passport-jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../entities/users/usuario.types';
import { PATIENT_ROUTES } from './patients.routes';

@Controller(PATIENT_ROUTES.BASE)
@UseGuards(PassportJwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.ESTANDAR)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  /**
   * GET /api/v1/patients
   * Lista pacientes de forma paginada
   */
  @Get(PATIENT_ROUTES.GET_ALL)
  async findAll(
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponseDto<PatientListDto>> {
    const page = query.page ? Number(query.page) : 1;
    const limit = query.limit ? Number(query.limit) : 10;
    
    return await this.patientsService.findAllPaginated(page, limit);
  }

  /**
   * GET /api/v1/patients/document?documentType=CC&documentNumber=1234567890
   * Busca un paciente por tipo y número de documento
   * 
   * IMPORTANTE: Este endpoint debe estar ANTES de GET_BY_ID
   * para evitar que "document" se interprete como un ID
   */
  @Get(PATIENT_ROUTES.GET_BY_DOCUMENT)
  async findByDocument(
    @Query() searchDto: SearchByDocumentDto,
  ): Promise<PatientDetailDto> {
    return await this.patientsService.findByDocumentDetailed(
      searchDto.documentType,
      searchDto.documentNumber,
    );
  }

  /**
   * GET /api/v1/patients/:id
   * Obtiene un paciente específico
   */
  @Get(PATIENT_ROUTES.GET_BY_ID)
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<PatientDetailDto> {
    return await this.patientsService.findByIdDetailed(id);
  }

  /**
   * POST /api/v1/patients
   * Crea un nuevo paciente
   */
  @Post(PATIENT_ROUTES.CREATE)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createPatientDto: CreatePatientDto,
    @Request() req: any,
  ): Promise<PatientDetailDto> {
    const currentUserId = req.user.userId;
    return await this.patientsService.create(createPatientDto, currentUserId);
  }

  /**
   * PATCH /api/v1/patients/:id
   * Actualiza parcialmente un paciente
   */
  @Patch(PATIENT_ROUTES.UPDATE)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePatientDto: UpdatePatientDto,
    @Request() req: any,
  ): Promise<PatientDetailDto> {
    const currentUserId = req.user.userId;
    return await this.patientsService.update(id, updatePatientDto, currentUserId);
  }

  /**
   * DELETE /api/v1/patients/:id
   * Elimina un paciente físicamente
   */
  @Delete(PATIENT_ROUTES.DELETE)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
  ): Promise<{ mensaje: string }> {
    const currentUserId = req.user.userId;
    await this.patientsService.remove(id, currentUserId);
    return { 
      mensaje: 'Paciente eliminado exitosamente'
    };
  }
}
