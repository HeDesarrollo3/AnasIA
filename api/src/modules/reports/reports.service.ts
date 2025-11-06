/**
 * Servicio de Reportes Médicos
 * 
 * Responsabilidad: Proporcionar funcionalidad para buscar y obtener reportes médicos finalizados
 * 
 * Funcionalidades:
 * - Búsqueda de reportes por nombre o documento del paciente
 * - Solo retorna resultados con estado VERIFIED o CORRECTED
 * - Obtención de detalle completo de un reporte con todas sus predicciones y correcciones
 * - Identificación del médico que verificó o corrigió el resultado
 * - Paginación de resultados
 * 
 * Reglas de negocio:
 * - Solo resultados finalizados (VERIFIED o CORRECTED) son accesibles como reportes
 * - El médico responsable es el usuario que creó el resultado O el que lo corrigió
 * - Las correcciones sobrescriben las predicciones originales en el reporte final
 * - Los resultados se ordenan por fecha descendente
 * 
 * Control de acceso:
 * - Todos los usuarios pueden ver todos los reportes
 */

import { Injectable, Inject, NotFoundException, ForbiddenException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Result } from '../../entities/results/result.entity';
import { Patient } from '../../entities/patients/patient.entity';
import { User } from '../../entities/users/users.entity';
import { CorrectedResult } from '../../entities/corrections/corrected-result.entity';
import { Prediction } from '../../entities/predictions/prediction.entity';
import { Traceability } from '../../entities/traceabilities/traceability.entity';
import { ReportSearchQueryDto } from '../../DTOs/reports/report-search-query.dto';
import { ReportListDto } from '../../DTOs/reports/report-list.dto';
import { ReportDetailDto, PredictionReportDto, CorrectionInfoDto } from '../../DTOs/reports/report-detail.dto';
import { ReportSearchResponseDto } from '../../DTOs/reports/report-search-response.dto';
import { ResultStatus } from '../../entities/results/result.types';
import { UserRole } from '../../entities/users/usuario.types';
import { EntityType } from '../../entities/traceabilities/traceability.types';

@Injectable()
export class ReportsService {
  constructor(
    @Inject('RESULT_REPOSITORY')
    private resultRepository: Repository<Result>,
    @Inject('PATIENT_REPOSITORY')
    private patientRepository: Repository<Patient>,
    @Inject('USER_REPOSITORY')
    private userRepository: Repository<User>,
    @Inject('CORRECTED_RESULT_REPOSITORY')
    private correctedResultRepository: Repository<CorrectedResult>,
    @Inject('PREDICTION_REPOSITORY')
    private predictionRepository: Repository<Prediction>,
    @Inject('TRACEABILITY_REPOSITORY')
    private traceabilityRepository: Repository<Traceability>,
  ) {}

  /**
   * Busca reportes médicos por nombre o documento del paciente
   * Solo retorna resultados con estado VERIFIED o CORRECTED
   * 
   * @param query - Parámetros de búsqueda (patientName, patientDocument, page, limit)
   * @param currentUserId - ID del usuario actual (para control de acceso)
   * @param currentUserRole - Rol del usuario actual (para control de acceso)
   * @returns Lista paginada de reportes
   */
  async searchReports(
    query: ReportSearchQueryDto,
    currentUserId?: number,
    currentUserRole?: UserRole,
  ): Promise<ReportSearchResponseDto<ReportListDto>> {
    try {
      const { patientName, patientDocument, page = 1, limit = 10 } = query;

      // Validar que al menos uno de los campos de búsqueda esté presente
      if (!patientName && !patientDocument) {
        throw new NotFoundException('Debe proporcionar al menos un criterio de búsqueda (nombre o documento del paciente)');
      }

      // Validar y establecer paginación
      const currentPage = Math.max(1, page);
      const itemsPerPage = Math.min(Math.max(1, limit), 50); // Máximo 50 resultados por página
      const skip = (currentPage - 1) * itemsPerPage;

      // Construir query base
      const queryBuilder = this.resultRepository
        .createQueryBuilder('result')
        .leftJoinAndSelect('result.patient', 'patient')
        .leftJoinAndSelect('result.user', 'user')
        .leftJoinAndSelect('result.predictions', 'prediction')
        .leftJoinAndSelect('prediction.corrections', 'correction')
        .where('result.status IN (:...statuses)', {
          statuses: [ResultStatus.VERIFIED, ResultStatus.CORRECTED]
        });

      // Aplicar filtros de búsqueda
      if (patientName) {
        queryBuilder.andWhere('patient.fullName LIKE :patientName', {
          patientName: `%${patientName}%`
        });
      }

      if (patientDocument) {
        queryBuilder.andWhere('patient.documentNumber = :patientDocument', {
          patientDocument
        });
      }

      // Ordenar por fecha descendente (más recientes primero)
      queryBuilder.orderBy('result.dateAndHour', 'DESC');

      // Obtener total de resultados
      const total = await queryBuilder.getCount();

      // Aplicar paginación
      const results = await queryBuilder
        .skip(skip)
        .take(itemsPerPage)
        .getMany();

      // Transformar a DTO
      const data: ReportListDto[] = results.map(result => {
        return {
          resultId: result.resultId,
          dateAndHour: result.dateAndHour,
          status: result.status,
          patientName: result.patient.fullName,
          patientDocument: result.patient.documentNumber,
          patientPhoneNumber: result.patient.phoneNumber,
          patientPhonePrefix: result.patient.phonePrefix,
          patientEmail: result.patient.email,
          observations: result.observations,
        };
      });

      const totalPages = Math.ceil(total / itemsPerPage);

      return {
        data,
        total,
        page: currentPage,
        limit: itemsPerPage,
        totalPages,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error searching reports:', error);
      throw error;
    }
  }

  /**
   * Obtiene el detalle completo de un reporte por su ID
   * Incluye todas las predicciones, correcciones, imágenes y datos del médico responsable
   * 
   * @param id - ID del resultado
   * @param currentUserId - ID del usuario actual (para control de acceso)
   * @param currentUserRole - Rol del usuario actual (para control de acceso)
   * @returns Detalle completo del reporte
   */
  async getReportById(
    id: number,
    currentUserId?: number,
    currentUserRole?: UserRole,
  ): Promise<ReportDetailDto> {
    try {
      // Buscar resultado con todas sus relaciones
      const result = await this.resultRepository.findOne({
        where: { resultId: id },
        relations: [
          'patient',
          'user',
          'predictions',
          'predictions.corrections',
        ],
      });

      if (!result) {
        throw new NotFoundException(`Reporte con ID ${id} no encontrado`);
      }

      // Validar que el resultado está finalizado (VERIFIED o CORRECTED)
      if (result.status !== ResultStatus.VERIFIED && result.status !== ResultStatus.CORRECTED) {
        throw new NotFoundException(`El resultado con ID ${id} no está disponible como reporte (estado: ${result.status})`);
      }

      // Determinar el médico responsable (usuario que verificó o corrigió)
      const medicId = await this.getMedicResponsible(result);
      const medic = await this.userRepository.findOne({
        where: { userId: medicId },
      });

      if (!medic) {
        throw new NotFoundException(`Usuario responsable con ID ${medicId} no encontrado`);
      }

      // Construir predicciones con sus correcciones
      const predictions: PredictionReportDto[] = await Promise.all(
        result.predictions.map(async (pred) => {
          const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000';
          const imageUrl = pred.imagePath
            ? `${apiBaseUrl}/api/v1/files/predictions/${pred.imagePath}`
            : '';

          // Obtener corrección si existe
          let correction: CorrectionInfoDto | undefined;
          if (pred.corrections && pred.corrections.length > 0) {
            // Tomar la corrección más reciente
            const latestCorrection = pred.corrections.sort(
              (a, b) => b.correctedDate.getTime() - a.correctedDate.getTime()
            )[0];

            correction = {
              correctedResultId: latestCorrection.correctedResultId,
              correctedPrediction: latestCorrection.correctedPrediction,
              observations: latestCorrection.observations,
              correctedDate: latestCorrection.correctedDate,
              correctedBy: latestCorrection.correctedBy,
            };
          }

          // Determinar patrón final (corregido o original)
          const finalPattern = correction
            ? correction.correctedPrediction
            : pred.prediction;

          return {
            predictionId: pred.predictionId,
            prediction: pred.prediction,
            confidencePercentage: pred.confidencePercentage,
            imagePath: pred.imagePath,
            imageUrl,
            dilution: pred.dilution,
            correction,
            finalPattern,
          };
        })
      );

      // Filtrar solo las predicciones finales/relevantes para el reporte
      const finalPredictions = await this.filterFinalPredictions(result, predictions);

      // Construir DTO de respuesta
      const reportDetail: ReportDetailDto = {
        resultId: result.resultId,
        dateAndHour: result.dateAndHour,
        observations: result.observations,
        status: result.status,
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
        medic: {
          userId: medic.userId,
          fullName: medic.fullName,
          professionalCard: medic.professionalCard,
          email: medic.email,
          username: medic.username,
        },
        predictions: finalPredictions,
        createdAt: result.dateAndHour,
        lastModifiedAt: await this.getLastModificationDate(result),
      };

      return reportDetail;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      console.error('Error getting report by ID:', error);
      throw error;
    }
  }

  /**
   * Filtra las predicciones para obtener solo las finales/relevantes para el reporte
   * 
   * Estrategia:
   * 1. Si el resultado está CORRECTED, buscar en trazabilidad cuántas predicciones nuevas se agregaron
   * 2. Si se agregaron nuevas predicciones (newPredictionsAdded > 0), retornar solo las últimas N
   * 3. Si no hay información de trazabilidad, filtrar predicciones sin corrección (son las nuevas)
   * 4. Si todas tienen corrección o el resultado está VERIFIED, retornar todas
   * 
   * @param result - Resultado médico
   * @param predictions - Array completo de predicciones
   * @returns Array de predicciones finales
   */
  private async filterFinalPredictions(
    result: Result,
    predictions: PredictionReportDto[],
  ): Promise<PredictionReportDto[]> {
    // Si el resultado está VERIFIED, todas las predicciones son finales
    if (result.status === ResultStatus.VERIFIED) {
      return predictions;
    }

    // Si el resultado está CORRECTED, buscar información en trazabilidad
    if (result.status === ResultStatus.CORRECTED) {
      // Buscar la última trazabilidad de este resultado relacionada con UPDATE
      const lastTraceability = await this.traceabilityRepository
        .createQueryBuilder('traceability')
        .where('traceability.entityType = :entityType', { entityType: EntityType.RESULT })
        .andWhere('traceability.entityId = :entityId', { entityId: result.resultId })
        .andWhere('traceability.activityType = :activityType', { activityType: 'UPDATE' })
        .orderBy('traceability.dateAndHour', 'DESC')
        .getOne();

      if (lastTraceability && lastTraceability.newValue) {
        try {
          // Parsear el newValue para obtener newPredictionsAdded
          const newValueData = typeof lastTraceability.newValue === 'string'
            ? JSON.parse(lastTraceability.newValue)
            : lastTraceability.newValue;

          // Si hay información de nuevas predicciones agregadas
          if (newValueData.newPredictionsAdded && newValueData.newPredictionsAdded > 0) {
            const newPredictionsCount = newValueData.newPredictionsAdded;
            
            // Retornar solo las últimas N predicciones (las más recientes por predictionId)
            const sortedPredictions = [...predictions].sort((a, b) => b.predictionId - a.predictionId);
            return sortedPredictions.slice(0, newPredictionsCount);
          }
        } catch (error) {
          console.warn('Error parsing traceability newValue:', error);
          // Continuar con el fallback
        }
      }

      // Fallback: Si no hay información en trazabilidad, filtrar predicciones sin corrección
      const predictionsWithoutCorrection = predictions.filter(pred => !pred.correction);
      
      // Si hay predicciones sin corrección, esas son las nuevas/finales
      if (predictionsWithoutCorrection.length > 0) {
        return predictionsWithoutCorrection;
      }

      // Si todas tienen corrección, retornar todas (caso de corrección simple sin agregar imágenes)
      return predictions;
    }

    // Para cualquier otro estado, retornar todas
    return predictions;
  }

  /**
   * Determina el ID del médico responsable del resultado
   * 
   * @param result - Resultado médico
   * @returns ID del usuario responsable
   */
  private async getMedicResponsible(result: Result): Promise<number> {
    // Si el resultado fue corregido, buscar quién hizo la última corrección
    if (result.status === ResultStatus.CORRECTED && result.predictions) {
      const allCorrections: CorrectedResult[] = [];

      for (const pred of result.predictions) {
        if (pred.corrections && pred.corrections.length > 0) {
          allCorrections.push(...pred.corrections);
        }
      }

      if (allCorrections.length > 0) {
        // Ordenar por fecha y tomar la más reciente
        const latestCorrection = allCorrections.sort(
          (a, b) => b.correctedDate.getTime() - a.correctedDate.getTime()
        )[0];

        return latestCorrection.correctedBy;
      }
    }

    // Si no hay correcciones o es VERIFIED, retornar el usuario que creó el resultado
    return result.userId;
  }

  /**
   * Obtiene la fecha de última modificación del resultado
   * 
   * @param result - Resultado médico
   * @returns Fecha de última modificación
   */
  private async getLastModificationDate(result: Result): Promise<Date> {
    // Si el resultado fue corregido, buscar la fecha de la última corrección
    if (result.status === ResultStatus.CORRECTED && result.predictions) {
      const allCorrections: CorrectedResult[] = [];

      for (const pred of result.predictions) {
        if (pred.corrections && pred.corrections.length > 0) {
          allCorrections.push(...pred.corrections);
        }
      }

      if (allCorrections.length > 0) {
        // Ordenar por fecha y tomar la más reciente
        const latestCorrection = allCorrections.sort(
          (a, b) => b.correctedDate.getTime() - a.correctedDate.getTime()
        )[0];

        return latestCorrection.correctedDate;
      }
    }

    // Si no hay correcciones, retornar la fecha de creación
    return result.dateAndHour;
  }
}
