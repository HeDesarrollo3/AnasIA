/**
 * Servicio principal para gestión de resultados médicos
 * 
 * Funcionalidades principales:
 * - CRUD de resultados con restricciones por rol
 * - Búsquedas con filtros por estado y usuario
 * - Validaciones de existencia de paciente y usuario
 * - Paginación de resultados
 * - Control de acceso basado en roles
 * 
 * Reglas de negocio:
 * - Usuarios ESTANDAR solo ven/modifican sus propios resultados
 * - Usuarios ADMIN ven/modifican todos los resultados
 * - dateAndHour se genera automáticamente
 * - Solo se pueden actualizar status y observations
 * - No se permite eliminar resultados (trazabilidad médica)
 * 
 * Métodos de búsqueda:
 * - findAll(): Lista todos los resultados (con filtros)
 * - findAllPaginated(): Lista paginada con filtros por status
 * - findById(): Busca por ID con validación de existencia
 * - findByUserId(): Busca resultados de un usuario específico
 * 
 * Métodos CRUD:
 * - create(): Crea un nuevo resultado
 * - update(): Actualiza status y/u observations
 */

import { Injectable, Inject, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { plainToClass } from 'class-transformer';
import { Result } from '../entities/results/result.entity';
import { Patient } from '../entities/patients/patient.entity';
import { User } from '../entities/users/users.entity';
import { CorrectedResult } from '../entities/corrections/corrected-result.entity';
import { CreateResultDto } from '../DTOs/results/create-result.dto';
import { UpdateResultDto } from '../DTOs/results/update-result.dto';
import { ResultListDto } from '../DTOs/results/result-list.dto';
import { ResultDetailDto } from '../DTOs/results/result-detail.dto';
import { ResultCreatedDto } from '../DTOs/results/result-created.dto';
import { CreateCorrectionDto } from '../DTOs/results/create-correction.dto';
import { CorrectionDetailDto } from '../DTOs/results/correction-detail.dto';
import { PaginatedResponseDto } from '../DTOs/results/pagination-query.dto';
import { ResultStatus } from '../entities/results/result.types';
import { UserRole } from '../entities/users/usuario.types';

@Injectable()
export class ResultsService {
  constructor(
    @Inject('RESULT_REPOSITORY')
    private resultRepository: Repository<Result>,
    @Inject('PATIENT_REPOSITORY')
    private patientRepository: Repository<Patient>,
    @Inject('USER_REPOSITORY')
    private userRepository: Repository<User>,
    @Inject('CORRECTED_RESULT_REPOSITORY')
    private correctedResultRepository: Repository<CorrectedResult>,
  ) {}

  /**
   * Lista resultados de forma paginada con filtros
   * Aplica restricciones según el rol del usuario
   */
  async findAllPaginated(
    page: number = 1,
    limit: number = 10,
    status?: ResultStatus,
    currentUserId?: number,
    currentUserRole?: UserRole,
  ): Promise<PaginatedResponseDto<ResultListDto>> {
    try {
      // Validar y establecer valores por defecto
      const currentPage = Math.max(1, page);
      const itemsPerPage = Math.min(Math.max(1, limit), 100);
      const skip = (currentPage - 1) * itemsPerPage;

      // Construir query con filtros
      const queryBuilder = this.resultRepository
        .createQueryBuilder('result')
        .leftJoinAndSelect('result.patient', 'patient')
        .select([
          'result.resultId',
          'result.dateAndHour',
          'result.prediction',
          'result.confidencePercentage',
          'result.status',
          'patient.patientId',
          'patient.fullName',
          'patient.documentType',
          'patient.documentNumber',
        ]);

      // Filtrar por status si se proporciona
      if (status) {
        queryBuilder.where('result.status = :status', { status });
      }

      // Restricción por rol: ESTANDAR solo ve sus resultados
      if (currentUserRole === UserRole.ESTANDAR) {
        if (status) {
          queryBuilder.andWhere('result.userId = :userId', { userId: currentUserId });
        } else {
          queryBuilder.where('result.userId = :userId', { userId: currentUserId });
        }
      }

      // Ordenar por fecha más reciente
      queryBuilder.orderBy('result.dateAndHour', 'DESC');

      // Aplicar paginación
      queryBuilder.skip(skip).take(itemsPerPage);

      // Ejecutar query
      const [results, total] = await queryBuilder.getManyAndCount();

      // Mapear a DTO
      const data: ResultListDto[] = results.map(result => ({
        resultId: result.resultId,
        dateAndHour: result.dateAndHour,
        prediction: result.prediction,
        confidencePercentage: result.confidencePercentage,
        status: result.status,
        patient: {
          patientId: result.patient.patientId,
          fullName: result.patient.fullName,
          documentType: result.patient.documentType,
          documentNumber: result.patient.documentNumber,
        },
      }));

      return {
        data,
        total,
        page: currentPage,
        limit: itemsPerPage,
        totalPages: Math.ceil(total / itemsPerPage),
      };
    } catch (error) {
      console.error('Error fetching paginated results:', error);
      throw error;
    }
  }

  /**
   * Busca un resultado por ID con datos completos
   * Aplica restricciones según el rol del usuario
   */
  async findByIdDetailed(
    id: number,
    currentUserId?: number,
    currentUserRole?: UserRole,
  ): Promise<ResultDetailDto> {
    try {
      const result = await this.resultRepository
        .createQueryBuilder('result')
        .leftJoinAndSelect('result.patient', 'patient')
        .leftJoinAndSelect('result.user', 'user')
        .where('result.resultId = :id', { id })
        .getOne();

      if (!result) {
        throw new NotFoundException(`Resultado con ID ${id} no encontrado`);
      }

      // Restricción: ESTANDAR solo puede ver sus propios resultados
      if (currentUserRole === UserRole.ESTANDAR && result.userId !== currentUserId) {
        throw new ForbiddenException('No tienes permiso para acceder a este resultado');
      }

      // Mapear a DTO y excluir patientId y userId (ya están en los objetos anidados)
      const detailData = {
        resultId: result.resultId,
        dateAndHour: result.dateAndHour,
        prediction: result.prediction,
        confidencePercentage: result.confidencePercentage,
        observations: result.observations,
        status: result.status,
        patientId: result.patientId,
        userId: result.userId,
        patient: {
          patientId: result.patient.patientId,
          fullName: result.patient.fullName,
          documentType: result.patient.documentType,
          documentNumber: result.patient.documentNumber,
          gender: result.patient.gender,
          birthDate: result.patient.birthDate,
          phonePrefix: result.patient.phonePrefix,
          phoneNumber: result.patient.phoneNumber,
          email: result.patient.email,
        },
        user: {
          userId: result.user.userId,
          fullName: result.user.fullName,
          position: result.user.position,
        },
      };

      // Usar class-transformer para aplicar decoradores @Exclude
      return plainToClass(ResultDetailDto, detailData, { excludeExtraneousValues: true });
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      console.error('Error finding result by ID:', error);
      throw error;
    }
  }

  /**
   * Crea un nuevo resultado
   * Valida existencia de paciente y usuario
   * Retorna solo los datos del resultado creado (sin relaciones anidadas)
   */
  async create(
    createResultDto: CreateResultDto,
    currentUserId: number,
    currentUserRole: UserRole,
  ): Promise<ResultCreatedDto> {
    try {
      // Validar que el paciente existe
      const patient = await this.patientRepository.findOne({
        where: { patientId: createResultDto.patientId },
      });

      if (!patient) {
        throw new BadRequestException(
          `El paciente con ID ${createResultDto.patientId} no existe`
        );
      }

      // Validar que el usuario existe
      const user = await this.userRepository.findOne({
        where: { userId: createResultDto.userId },
      });

      if (!user) {
        throw new BadRequestException(
          `El usuario con ID ${createResultDto.userId} no existe`
        );
      }

      // Crear nuevo resultado
      const newResult = this.resultRepository.create(createResultDto);
      const savedResult = await this.resultRepository.save(newResult);

      // Obtener el resultado completo de la BD para que se aplique el DateTransformer
      const resultWithTransformedDate = await this.resultRepository.findOne({
        where: { resultId: savedResult.resultId },
      });

      if (!resultWithTransformedDate) {
        throw new Error('Error al recuperar el resultado creado');
      }

      // Retornar solo los datos del resultado creado
      return {
        resultId: resultWithTransformedDate.resultId,
        dateAndHour: resultWithTransformedDate.dateAndHour,
        prediction: resultWithTransformedDate.prediction,
        confidencePercentage: resultWithTransformedDate.confidencePercentage,
        observations: resultWithTransformedDate.observations || null,
        status: resultWithTransformedDate.status,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      console.error('Error creating result:', error);
      throw error;
    }
  }

  /**
   * Actualiza un resultado (solo status y observations)
   * Aplica restricciones según el rol del usuario
   */
  async update(
    id: number,
    updateResultDto: UpdateResultDto,
    currentUserId?: number,
    currentUserRole?: UserRole,
  ): Promise<ResultDetailDto> {
    try {
      // Verificar que el resultado existe
      const result = await this.resultRepository.findOne({
        where: { resultId: id },
      });

      if (!result) {
        throw new NotFoundException(`Resultado con ID ${id} no encontrado`);
      }

      // Restricción: ESTANDAR solo puede modificar sus propios resultados
      if (currentUserRole === UserRole.ESTANDAR && result.userId !== currentUserId) {
        throw new ForbiddenException('No tienes permiso para modificar este resultado');
      }

      // Actualizar solo campos permitidos
      await this.resultRepository.update(id, updateResultDto);

      // Retornar resultado actualizado con transformación aplicada
      return await this.findByIdDetailed(id, currentUserId, currentUserRole);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      console.error('Error updating result:', error);
      throw error;
    }
  }

  /**
   * Crea una corrección para un resultado
   * Reglas de acceso:
   * - ESTANDAR: Solo puede corregir sus propios resultados con status PENDING o CORRECTED
   * - ADMIN: Puede corregir cualquier resultado en cualquier estado
   */
  async createCorrection(
    resultId: number,
    createCorrectionDto: CreateCorrectionDto,
    currentUserId: number,
    currentUserRole: UserRole,
  ): Promise<CorrectionDetailDto> {
    try {
      // Verificar que el resultado existe
      const result = await this.resultRepository.findOne({
        where: { resultId },
      });

      if (!result) {
        throw new NotFoundException(`Resultado con ID ${resultId} no encontrado`);
      }

      // Validar permisos según rol
      if (currentUserRole === UserRole.ESTANDAR) {
        // ESTANDAR solo puede corregir sus propios resultados
        if (result.userId !== currentUserId) {
          throw new ForbiddenException('No tienes permiso para corregir este resultado');
        }

        // ESTANDAR solo puede corregir resultados PENDING o CORRECTED
        if (result.status === ResultStatus.VERIFIED) {
          throw new ForbiddenException('No puedes corregir un resultado verificado. Solo un administrador puede hacerlo');
        }
      }

      // Crear la corrección
      const newCorrection = this.correctedResultRepository.create({
        resultId,
        correctedPrediction: createCorrectionDto.correctedPrediction,
        observations: createCorrectionDto.observations,
        correctedBy: currentUserId,
      });

      const savedCorrection = await this.correctedResultRepository.save(newCorrection);

      // Actualizar el estado del resultado a CORRECTED
      await this.resultRepository.update(resultId, { status: ResultStatus.CORRECTED });

      // Obtener la corrección completa con datos del usuario
      return await this.getCorrectionById(savedCorrection.correctedResultId);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      console.error('Error creating correction:', error);
      throw error;
    }
  }

  /**
   * Obtiene todas las correcciones de un resultado
   * Ordenadas por fecha descendente (más reciente primero)
   */
  async getCorrections(
    resultId: number,
    currentUserId: number,
    currentUserRole: UserRole,
  ): Promise<CorrectionDetailDto[]> {
    try {
      // Verificar que el resultado existe y que el usuario tiene acceso
      const result = await this.resultRepository.findOne({
        where: { resultId },
      });

      if (!result) {
        throw new NotFoundException(`Resultado con ID ${resultId} no encontrado`);
      }

      // ESTANDAR solo puede ver correcciones de sus propios resultados
      if (currentUserRole === UserRole.ESTANDAR && result.userId !== currentUserId) {
        throw new ForbiddenException('No tienes permiso para ver las correcciones de este resultado');
      }

      // Obtener todas las correcciones
      const corrections = await this.correctedResultRepository
        .createQueryBuilder('correction')
        .leftJoinAndSelect('correction.user', 'user')
        .where('correction.resultId = :resultId', { resultId })
        .orderBy('correction.correctedDate', 'DESC')
        .getMany();

      // Mapear a DTO
      return corrections.map(correction => ({
        correctedResultId: correction.correctedResultId,
        correctedPrediction: correction.correctedPrediction,
        observations: correction.observations,
        correctedDate: correction.correctedDate,
        correctedBy: {
          userId: correction.user.userId,
          username: correction.user.username,
          fullName: correction.user.fullName,
          position: correction.user.position,
        },
      }));
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      console.error('Error getting corrections:', error);
      throw error;
    }
  }

  /**
   * Obtiene la última corrección de un resultado (la vigente)
   */
  async getLatestCorrection(
    resultId: number,
    currentUserId: number,
    currentUserRole: UserRole,
  ): Promise<CorrectionDetailDto> {
    try {
      const corrections = await this.getCorrections(resultId, currentUserId, currentUserRole);

      if (corrections.length === 0) {
        throw new NotFoundException(`No se encontraron correcciones para el resultado con ID ${resultId}`);
      }

      return corrections[0]; // La primera es la más reciente
    } catch (error) {
      throw error;
    }
  }

  /**
   * Método auxiliar para obtener una corrección por ID con datos del usuario
   */
  private async getCorrectionById(correctedResultId: number): Promise<CorrectionDetailDto> {
    const correction = await this.correctedResultRepository
      .createQueryBuilder('correction')
      .leftJoinAndSelect('correction.user', 'user')
      .where('correction.correctedResultId = :correctedResultId', { correctedResultId })
      .getOne();

    if (!correction) {
      throw new NotFoundException(`Corrección con ID ${correctedResultId} no encontrada`);
    }

    return {
      correctedResultId: correction.correctedResultId,
      correctedPrediction: correction.correctedPrediction,
      observations: correction.observations,
      correctedDate: correction.correctedDate,
      correctedBy: {
        userId: correction.user.userId,
        username: correction.user.username,
        fullName: correction.user.fullName,
        position: correction.user.position,
      },
    };
  }
}
