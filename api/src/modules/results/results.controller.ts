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
 * POST /api/v1/results/batch/with-files
 * - Crea un resultado con múltiples predicciones Y archivos de imagen
 * - Body: multipart/form-data (images + data JSON)
 * - Retorna: ResultCreatedDto del resultado creado
 * - Valida existencia de paciente y usuario
 * - Guarda archivos de imagen en disco
 * 
 * POST /api/v1/results/:id/predictions/with-files
 * - Agrega nuevas predicciones con archivos a un resultado existente
 * - Body: multipart/form-data (images + data JSON)
 * - Retorna: ResultDetailDto actualizado
 * - Permite continuar análisis agregando más imágenes
 * 
 * PATCH /api/v1/results/:id
 * - Actualiza parcialmente un resultado
 * - Body: UpdateResultDto (solo status y/u observations)
 * - Retorna: ResultDetailDto del resultado actualizado
 * - Solo permite actualizar status y observations
 * 
 * POST /api/v1/results/corrections
 * - Crea una corrección individual para una predicción
 * - Body: CreateCorrectionDto
 * - Retorna: CorrectionDetailDto de la corrección creada
 * - Actualiza automáticamente el estado del resultado a CORRECTED
 * - Genera un registro de trazabilidad individual
 * 
 * POST /api/v1/results/corrections/batch
 * - Crea múltiples correcciones en batch con UN ÚNICO registro de trazabilidad
 * - Body: CreateBatchCorrectionsExistingDto
 * - Retorna: Array de CorrectionDetailDto
 * - Todas las correcciones deben pertenecer al mismo resultado
 * - Genera un solo registro de trazabilidad consolidado
 * 
 * GET /api/v1/results/:id/corrections
 * - Obtiene todas las correcciones de un resultado
 * - Retorna: Array de CorrectionDetailDto
 * - Ordenadas por fecha descendente (más reciente primero)
 * 
 * GET /api/v1/results/:id/corrections/latest
 * - Obtiene la última corrección de un resultado (la vigente)
 * - Retorna: CorrectionDetailDto
 * - Útil para obtener solo la corrección actual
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
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ResultsService } from './results.service';
import { UpdateResultDto } from '../../DTOs/results/update-result.dto';
import { CreateCorrectionDto } from '../../DTOs/results/create-correction.dto';
import { CreateBatchCorrectionsExistingDto } from '../../DTOs/results/create-batch-corrections-existing.dto';
import { CreateBatchResultsWithFilesDto } from '../../DTOs/results/create-batch-results-with-files.dto';
import { AddPredictionsToResultDto } from '../../DTOs/results/add-predictions-to-result.dto';
import { ResultListDto } from '../../DTOs/results/result-list.dto';
import { ResultDetailDto } from '../../DTOs/results/result-detail.dto';
import { ResultCreatedDto } from '../../DTOs/results/result-created.dto';
import { CorrectionDetailDto } from '../../DTOs/results/correction-detail.dto';
import { ResultStatisticsDto } from '../../DTOs/results/result-statistics.dto';
import { StatisticsQueryDto } from '../../DTOs/results/statistics-query.dto';
import { PaginatedResponseDto, PaginationQueryDto } from '../../DTOs/results/pagination-query.dto';
import { PassportJwtAuthGuard } from '../auth/guards/passport-jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../entities/users/usuario.types';
import { RESULT_ROUTES } from './results.routes';
import {
  MAX_FILES_PER_REQUEST,
  MAX_FILE_SIZE,
  ALLOWED_MIME_TYPES,
} from '../files/files.types';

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
   * GET /api/v1/results/statistics
   * Obtiene estadísticas de resultados para el dashboard de análisis
   *
   * IMPORTANTE: Este endpoint debe estar ANTES de GET /:id para que NestJS
   * no interprete "statistics" como un ID
   *
   * Query params opcionales:
   * - dateFrom: Fecha inicio en formato YYYY-MM-DD
   * - dateTo: Fecha fin en formato YYYY-MM-DD
   *
   * Validaciones automáticas:
   * - Las fechas deben tener formato YYYY-MM-DD
   * - dateFrom no puede ser posterior a dateTo
   *
   * Retorna:
   * - totalValidated: Total de resultados validados (VERIFIED o CORRECTED)
   * - precision: % de resultados VERIFIED sin correcciones
   * - correctionRate: % de resultados CORRECTED (con correcciones)
   * - totalVerifiedWithoutCorrections: Número de resultados correctamente clasificados
   * - totalCorrected: Número de resultados corregidos
   */
  @Get(RESULT_ROUTES.GET_STATISTICS)
  async getStatistics(
    @Request() request,
    @Query() query: StatisticsQueryDto,
  ): Promise<ResultStatisticsDto> {
    const currentUserId = request.user.userId;
    const currentUserRole = request.user.role;

    return await this.resultsService.getStatistics(
      currentUserId,
      currentUserRole,
      query.dateFrom,
      query.dateTo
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
   * POST /api/v1/results/batch/with-files
   * Crea un resultado con múltiples predicciones Y archivos de imagen
   *
   * Este endpoint recibe:
   * - Archivos de imagen (multipart/form-data, campo "images")
   * - Datos JSON del resultado (multipart/form-data, campo "data")
   *
   * Formato del request:
   * Content-Type: multipart/form-data
   *
   * FormData:
   * - images: Array de archivos de imagen
   * - data: JSON string con CreateBatchResultsWithFilesDto
   *
   * Ejemplo de uso desde React:
   * ```javascript
   * const formData = new FormData();
   * images.forEach(img => formData.append('images', img.file));
   * formData.append('data', JSON.stringify({
   *   patientId: 1,
   *   userId: 2,
   *   predictions: [
   *     { prediction: 'AC-1', confidencePercentage: 87.5, dilution: '5' },
   *     { prediction: 'AC-2', confidencePercentage: 92.3, dilution: '10' }
   *   ],
   *   observations: 'Análisis completo',
   *   status: 'VERIFIED'
   * }));
   *
   * const response = await fetch('/api/v1/results/batch/with-files', {
   *   method: 'POST',
   *   headers: { 'Authorization': `Bearer ${token}` },
   *   body: formData
   * });
   * ```
   *
   * Validaciones:
   * - Máximo 20 archivos por request
   * - Tamaño máximo por archivo: 10MB
   * - Tipos permitidos: image/jpeg, image/png, image/bmp, image/tiff
   * - El número de archivos debe coincidir con el número de predicciones
   *
   * @returns Resultado creado con ID y fecha
   */
  @Post(RESULT_ROUTES.CREATE_BATCH_WITH_FILES)
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FilesInterceptor('images', MAX_FILES_PER_REQUEST, {
      limits: {
        fileSize: MAX_FILE_SIZE,
      },
      fileFilter: (req, file, callback) => {
        // Validar tipo MIME
        if (!ALLOWED_MIME_TYPES.includes(file.mimetype as any)) {
          return callback(
            new BadRequestException(
              `Tipo de archivo no permitido: ${file.mimetype}. Solo se aceptan: ${ALLOWED_MIME_TYPES.join(', ')}`
            ),
            false
          );
        }
        callback(null, true);
      },
    })
  )
  async createBatchWithFiles(
    @UploadedFiles() images: Express.Multer.File[],
    @Body('data') dataString: string,
    @Request() request,
  ): Promise<ResultCreatedDto> {
    try {
      // Validar que se subieron archivos
      if (!images || images.length === 0) {
        throw new BadRequestException('Debe proporcionar al menos una imagen');
      }

      // Parsear datos JSON del campo 'data'
      let createBatchDto: CreateBatchResultsWithFilesDto;
      try {
        const parsedData = JSON.parse(dataString);
        createBatchDto = parsedData as CreateBatchResultsWithFilesDto;
      } catch (error) {
        throw new BadRequestException(
          'El campo "data" debe ser un JSON válido'
        );
      }

      const currentUserId = request.user.userId;
      const currentUserRole = request.user.role;

      // Llamar al servicio que maneja archivos
      return await this.resultsService.createBatchWithFiles(
        createBatchDto,
        images,
        currentUserId,
        currentUserRole
      );
    } catch (error) {
      // Si hay error, FilesService hace rollback eliminando archivos guardados
      throw error;
    }
  }

  /**
   * POST /api/v1/results/:id/predictions/with-files
   * Agrega nuevas predicciones con archivos a un resultado existente
   * 
   * Permite continuar un análisis agregando más imágenes al mismo resultado.
   * También actualiza diluciones de predicciones existentes si se modificaron.
   * 
   * @param id - ID del resultado existente
   * @param images - Nuevos archivos de imagen
   * @param dataString - JSON con newPredictions, updatedDilutions, observations
   * @returns Resultado actualizado
   */
  @Post(RESULT_ROUTES.ADD_PREDICTIONS_TO_RESULT)
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FilesInterceptor('images', MAX_FILES_PER_REQUEST, {
      limits: {
        fileSize: MAX_FILE_SIZE,
      },
      fileFilter: (req, file, callback) => {
        if (!ALLOWED_MIME_TYPES.includes(file.mimetype as any)) {
          return callback(
            new BadRequestException(
              `Tipo de archivo no permitido: ${file.mimetype}. Solo se aceptan: ${ALLOWED_MIME_TYPES.join(', ')}`
            ),
            false
          );
        }
        callback(null, true);
      },
    })
  )
  async addPredictionsToResult(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFiles() images: Express.Multer.File[],
    @Body('data') dataString: string,
    @Request() request,
  ): Promise<ResultDetailDto> {
    try {
      // Validar que se subieron archivos
      if (!images || images.length === 0) {
        throw new BadRequestException('Debe proporcionar al menos una imagen nueva');
      }

      // Parsear datos JSON
      let addPredictionsDto: AddPredictionsToResultDto;
      try {
        const parsedData = JSON.parse(dataString);
        addPredictionsDto = parsedData as AddPredictionsToResultDto;
      } catch (error) {
        throw new BadRequestException('El campo "data" debe ser un JSON válido');
      }

      const currentUserId = request.user.userId;
      const currentUserRole = request.user.role;

      // Llamar al servicio
      return await this.resultsService.addPredictionsToResult(
        id,
        addPredictionsDto,
        images,
        currentUserId,
        currentUserRole
      );
    } catch (error) {
      throw error;
    }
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
   * POST /api/v1/results/corrections
   * Crea una corrección para una predicción específica
   * 
   * El predictionId viene en el body del DTO
   */
  @Post(RESULT_ROUTES.CREATE_CORRECTION)
  @HttpCode(HttpStatus.CREATED)
  async createCorrection(
    @Body() createCorrectionDto: CreateCorrectionDto,
    @Request() request,
  ): Promise<CorrectionDetailDto> {
    const currentUserId = request.user.userId;
    const currentUserRole = request.user.role;
    
    return await this.resultsService.createCorrection(createCorrectionDto, currentUserId, currentUserRole);
  }

  /**
   * POST /api/v1/results/corrections/batch
   * Crea múltiples correcciones en batch con UN ÚNICO registro de trazabilidad
   * 
   * IMPORTANTE: Esta ruta debe estar ANTES de GET /:id/corrections para que
   * NestJS no interprete "batch" como un ID de resultado
   * 
   * Body: CreateBatchCorrectionsExistingDto con array de correcciones
   * 
   * Todas las correcciones deben pertenecer al mismo resultado
   * Se genera un solo registro de trazabilidad consolidado
   */
  @Post(RESULT_ROUTES.CREATE_BATCH_CORRECTIONS)
  @HttpCode(HttpStatus.CREATED)
  async createBatchCorrections(
    @Body() createBatchCorrectionsDto: CreateBatchCorrectionsExistingDto,
    @Request() request,
  ): Promise<CorrectionDetailDto[]> {
    const currentUserId = request.user.userId;
    const currentUserRole = request.user.role;
    
    return await this.resultsService.createBatchCorrectionsForExisting(
      createBatchCorrectionsDto,
      currentUserId,
      currentUserRole
    );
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
