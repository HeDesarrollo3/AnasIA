/**
 * Servicio de trazabilidad centralizado
 * 
 * Funcionalidades principales:
 * - Registro unificado de acciones en el sistema
 * - Detección automática de cambios entre valores antiguos y nuevos
 * - Soporte para múltiples tipos de entidades (USER, PATIENT, RESULT, CORRECTION)
 * - Registro de operaciones CRUD con información detallada
 * 
 * Métodos principales:
 * - logCreate(): Registra creación de entidades
 * - logUpdate(): Registra actualización con detección de campos modificados
 * - logDelete(): Registra eliminación de entidades
 * - logAction(): Método genérico para acciones personalizadas
 * 
 * Principios aplicados:
 * - DRY: Código centralizado y reutilizable
 * - Single Responsibility: Solo maneja trazabilidad
 * - Open/Closed: Extensible para nuevos tipos de entidad
 */

import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Traceability } from '../../entities/traceabilities/traceability.entity';
import { ActivityType, EntityType, ACTIVITY_TYPE_CHOICES, ENTITY_TYPE_CHOICES } from '../../entities/traceabilities/traceability.types';
import { User } from '../../entities/users/users.entity';
import { Patient } from '../../entities/patients/patient.entity';
import { Result } from '../../entities/results/result.entity';
import { CorrectedResult } from '../../entities/corrections/corrected-result.entity';
import { Prediction } from '../../entities/predictions/prediction.entity';
import { TraceabilityListDto } from '../../DTOs/traceability/traceability-list.dto';
import { TraceabilityDetailDto, GeneralInfoDto, UserInfoDto, PatientInfoDto, AffectedUserInfoDto, ResultInfoDto, FieldChangeDto } from '../../DTOs/traceability/traceability-detail.dto';
import { getFieldLabel } from '../../common/constants/field-labels.constants';
import { PaginatedResponseDto } from '../../DTOs/traceability/pagination-query.dto';

/**
 * Interfaz para datos de trazabilidad
 */
interface TraceabilityData {
  activityType: ActivityType;
  entityType: EntityType;
  entityId: number;
  userId: number;
  fieldChanged?: string;
  previousValue?: string;
  newValue?: string;
}

@Injectable()
export class TraceabilityService {
  constructor(
    @Inject('TRACEABILITY_REPOSITORY')
    private traceabilityRepository: Repository<Traceability>,
    @Inject('USER_REPOSITORY')
    private userRepository: Repository<User>,
    @Inject('PATIENT_REPOSITORY')
    private patientRepository: Repository<Patient>,
    @Inject('RESULT_REPOSITORY')
    private resultRepository: Repository<Result>,
    @Inject('CORRECTED_RESULT_REPOSITORY')
    private correctedResultRepository: Repository<CorrectedResult>,
    @Inject('PREDICTION_REPOSITORY')
    private predictionRepository: Repository<Prediction>,
  ) {}

  /**
   * Registra una acción de creación
   * @param entityType - Tipo de entidad (USER, PATIENT, RESULT, CORRECTION)
   * @param entityId - ID de la entidad creada
   * @param userId - ID del usuario que realizó la acción
   * @param entityData - Datos de la entidad creada (opcional, para detalle)
   */
  async logCreate(
    entityType: EntityType,
    entityId: number,
    userId: number,
    entityData?: Record<string, any>,
  ): Promise<void> {
    try {
      const traceabilityEntry = this.traceabilityRepository.create({
        activityType: ActivityType.CREATE,
        entityType,
        entityId,
        userId,
        newValue: entityData ? JSON.stringify(this.sanitizeData(entityData)) : undefined,
      });

      await this.traceabilityRepository.save(traceabilityEntry);
    } catch (error) {
      console.error('Error logging create action:', error);
      // No lanzamos el error para que no afecte la operación principal
    }
  }

  /**
   * Registra una acción de actualización con detección automática de cambios
   * @param entityType - Tipo de entidad
   * @param entityId - ID de la entidad actualizada
   * @param userId - ID del usuario que realizó la acción
   * @param previousData - Datos anteriores de la entidad
   * @param newData - Nuevos datos de la entidad
   */
  async logUpdate(
    entityType: EntityType,
    entityId: number,
    userId: number,
    previousData: Record<string, any>,
    newData: Record<string, any>,
  ): Promise<void> {
    try {
      const changes = this.detectChanges(previousData, newData);

      // Si no hay cambios, no registramos nada
      if (changes.length === 0) {
        return;
      }

      // Registrar cada campo cambiado
      const traceabilityEntries = changes.map(change =>
        this.traceabilityRepository.create({
          activityType: ActivityType.UPDATE,
          entityType,
          entityId,
          userId,
          fieldChanged: change.field,
          previousValue: change.oldValue,
          newValue: change.newValue,
        }),
      );

      await this.traceabilityRepository.save(traceabilityEntries);
    } catch (error) {
      console.error('Error logging update action:', error);
      // No lanzamos el error para que no afecte la operación principal
    }
  }

  /**
   * Registra una acción de actualización consolidada en un ÚNICO registro
   * Útil cuando se quiere agrupar múltiples cambios en una sola entrada de trazabilidad
   * 
   * @param entityType - Tipo de entidad
   * @param entityId - ID de la entidad actualizada
   * @param userId - ID del usuario que realizó la acción
   * @param previousData - Datos anteriores de la entidad (se almacena como JSON en previousValue)
   * @param newData - Nuevos datos de la entidad (se almacena como JSON en newValue)
   */
  async logUpdateConsolidated(
    entityType: EntityType,
    entityId: number,
    userId: number,
    previousData: Record<string, any>,
    newData: Record<string, any>,
  ): Promise<void> {
    try {
      const traceabilityEntry = this.traceabilityRepository.create({
        activityType: ActivityType.UPDATE,
        entityType,
        entityId,
        userId,
        previousValue: JSON.stringify(this.sanitizeData(previousData)),
        newValue: JSON.stringify(this.sanitizeData(newData)),
      });

      await this.traceabilityRepository.save(traceabilityEntry);
    } catch (error) {
      console.error('Error logging consolidated update action:', error);
      // No lanzamos el error para que no afecte la operación principal
    }
  }


  /**
   * Registra una acción de eliminación
   * @param entityType - Tipo de entidad
   * @param entityId - ID de la entidad eliminada
   * @param userId - ID del usuario que realizó la acción
   * @param entityData - Datos de la entidad eliminada (opcional)
   */
  async logDelete(
    entityType: EntityType,
    entityId: number,
    userId: number,
    entityData?: Record<string, any>,
  ): Promise<void> {
    try {
      const traceabilityEntry = this.traceabilityRepository.create({
        activityType: ActivityType.DELETE,
        entityType,
        entityId,
        userId,
        previousValue: entityData ? JSON.stringify(this.sanitizeData(entityData)) : undefined,
      });

      await this.traceabilityRepository.save(traceabilityEntry);
    } catch (error) {
      console.error('Error logging delete action:', error);
      // No lanzamos el error para que no afecte la operación principal
    }
  }

  /**
   * Registra una acción personalizada
   * @param data - Datos completos de trazabilidad
   */
  async logAction(data: TraceabilityData): Promise<void> {
    try {
      const traceabilityEntry = this.traceabilityRepository.create(data);
      await this.traceabilityRepository.save(traceabilityEntry);
    } catch (error) {
      console.error('Error logging custom action:', error);
      // No lanzamos el error para que no afecte la operación principal
    }
  }

  /**
   * Detecta cambios entre dos objetos
   * @param oldData - Datos anteriores
   * @param newData - Datos nuevos
   * @returns Array de cambios detectados
   */
  private detectChanges(
    oldData: Record<string, any>,
    newData: Record<string, any>,
  ): Array<{ field: string; oldValue: string; newValue: string }> {
    const changes: Array<{ field: string; oldValue: string; newValue: string }> = [];

    // Obtener todos los campos que están en newData
    for (const key of Object.keys(newData)) {
      // Ignorar campos undefined o null en newData (no fueron enviados en la actualización)
      if (newData[key] === undefined || newData[key] === null) {
        continue;
      }

      // Ignorar campos internos y de metadatos
      if (this.shouldIgnoreField(key)) {
        continue;
      }

      const oldValue = oldData[key];
      const newValue = newData[key];

      // Comparar valores (considerar diferentes tipos)
      if (!this.areValuesEqual(oldValue, newValue)) {
        changes.push({
          field: key,
          oldValue: this.serializeValue(oldValue),
          newValue: this.serializeValue(newValue),
        });
      }
    }

    return changes;
  }

  /**
   * Determina si un campo debe ser ignorado en el tracking
   * @param field - Nombre del campo
   * @returns true si debe ignorarse
   */
  private shouldIgnoreField(field: string): boolean {
    const ignoredFields = [
      'password',
      'dateAndHour',
      'dateJoined',
      'lastLogin',
      'correctedDate',
      'createdAt',
      'updatedAt',
    ];

    return ignoredFields.includes(field);
  }

  /**
   * Compara dos valores considerando diferentes tipos
   * @param value1 - Primer valor
   * @param value2 - Segundo valor
   * @returns true si son iguales
   */
  private areValuesEqual(value1: any, value2: any): boolean {
    // Si ambos son null o undefined, son iguales
    if (value1 == null && value2 == null) {
      return true;
    }

    // Si uno es null y el otro no, son diferentes
    if (value1 == null || value2 == null) {
      return false;
    }

    // Para fechas, comparar como strings
    if (value1 instanceof Date && value2 instanceof Date) {
      return value1.getTime() === value2.getTime();
    }

    // Para objetos, comparar como JSON
    if (typeof value1 === 'object' && typeof value2 === 'object') {
      return JSON.stringify(value1) === JSON.stringify(value2);
    }

    // Comparación normal
    return value1 === value2;
  }

  /**
   * Serializa un valor a string para almacenamiento
   * @param value - Valor a serializar
   * @returns Valor serializado
   */
  private serializeValue(value: any): string {
    if (value == null) {
      return '';
    }

    if (value instanceof Date) {
      return value.toISOString();
    }

    if (typeof value === 'object') {
      return JSON.stringify(value);
    }

    return String(value);
  }

  /**
   * Sanitiza datos removiendo campos sensibles
   * @param data - Datos a sanitizar
   * @returns Datos sanitizados
   */
  private sanitizeData(data: Record<string, any>): Record<string, any> {
    const sanitized = { ...data };

    // Remover campos sensibles
    const sensitiveFields = ['password', 'token', 'refreshToken'];
    sensitiveFields.forEach(field => {
      if (field in sanitized) {
        delete sanitized[field];
      }
    });

    return sanitized;
  }

  /**
   * Obtiene todas las trazabilidades de forma paginada
   * @param page - Número de página
   * @param limit - Cantidad de registros por página
   * @returns Respuesta paginada con lista de trazabilidades
   */
  async findAllPaginated(page: number, limit: number): Promise<PaginatedResponseDto<TraceabilityListDto>> {
    const skip = (page - 1) * limit;

    const [traceabilities, total] = await this.traceabilityRepository.findAndCount({
      relations: ['user'],
      order: { dateAndHour: 'DESC' },
      skip,
      take: limit,
    });

    const data = await Promise.all(
      traceabilities.map(async (trace) => await this.mapToListDto(trace))
    );

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Obtiene el detalle completo de una trazabilidad
   * @param id - ID de la trazabilidad
   * @returns Detalle completo de la trazabilidad
   */
  async findById(id: number): Promise<TraceabilityDetailDto> {
    const traceability = await this.traceabilityRepository.findOne({
      where: { traceabilityId: id },
      relations: ['user'],
    });

    if (!traceability) {
      throw new NotFoundException(`Trazabilidad con ID ${id} no encontrada`);
    }

    return await this.mapToDetailDto(traceability);
  }

  /**
   * Mapea una entidad Traceability a TraceabilityListDto
   * @param trace - Entidad de trazabilidad
   * @returns DTO de lista
   */
  private async mapToListDto(trace: Traceability): Promise<TraceabilityListDto> {
    const activityTypeLabel = this.getActivityTypeLabel(trace.activityType);

    return {
      traceabilityId: trace.traceabilityId,
      userFullName: trace.user?.fullName || 'Usuario desconocido',
      userRole: trace.user?.role || 'N/A',
      dateAndHour: trace.dateAndHour,
      activityTypeLabel,
    };
  }

  /**
   * Mapea una entidad Traceability a TraceabilityDetailDto
   * @param trace - Entidad de trazabilidad
   * @returns DTO de detalle completo
   */
  private async mapToDetailDto(trace: Traceability): Promise<TraceabilityDetailDto> {
    // 1. Información General
    const generalInfo: GeneralInfoDto = {
      dateAndHour: trace.dateAndHour,
      activityType: trace.activityType,
      activityTypeLabel: this.getActivityTypeLabel(trace.activityType),
    };

    // 2. Usuario que realizó la actividad
    const userInfo: UserInfoDto = {
      userId: trace.user.userId,
      username: trace.user.username,
      fullName: trace.user.fullName,
      role: trace.user.role,
      email: trace.user.email,
    };

    // 3. Información de la entidad afectada
    let patientInfo: PatientInfoDto | undefined;
    let affectedUserInfo: AffectedUserInfoDto | undefined;
    let resultInfo: ResultInfoDto | undefined;

    if (trace.entityType === EntityType.PATIENT) {
      const patient = await this.patientRepository.findOne({
        where: { patientId: trace.entityId },
      });
      if (patient) {
        patientInfo = {
          patientId: patient.patientId,
          fullName: patient.fullName,
          documentType: patient.documentType,
          documentNumber: patient.documentNumber,
        };
      }
    } else if (trace.entityType === EntityType.USER) {
      const user = await this.userRepository.findOne({
        where: { userId: trace.entityId },
      });
      if (user) {
        affectedUserInfo = {
          userId: user.userId,
          username: user.username,
          fullName: user.fullName,
          role: user.role,
          email: user.email,
        };
      }
  } else if (trace.entityType === EntityType.RESULT) {
    const result = await this.resultRepository.findOne({
      where: { resultId: trace.entityId },
      relations: ['patient'], // Cargar siempre el paciente
    });
    
    if (result) {
      const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:8001';
      
      // Intentar obtener predicciones históricas de newValue o previousValue
      let predictions: any[] = [];
      let predictionsCount = 0;
      
      try {
        // Para CREATE, las predicciones están en newValue.predictions
        if (trace.activityType === ActivityType.CREATE && trace.newValue) {
          const newValueData = JSON.parse(trace.newValue);
          if (newValueData.predictions && Array.isArray(newValueData.predictions)) {
            predictions = newValueData.predictions;
            predictionsCount = newValueData.predictionsCount || predictions.length;
          }
        }
        // Para UPDATE consolidado, las predicciones están en newValue.predictions (TODAS las del resultado)
        else if (trace.activityType === ActivityType.UPDATE && trace.newValue && !trace.fieldChanged) {
          const newValueData = JSON.parse(trace.newValue);
          // Priorizar newValue.predictions (todas las predicciones del resultado)
          if (newValueData.predictions && Array.isArray(newValueData.predictions)) {
            predictions = newValueData.predictions;
            predictionsCount = newValueData.predictionsCount || predictions.length;
            
            // IMPORTANTE: Para UPDATE, SIEMPRE cargar las correcciones actuales de la BD
            // porque las correcciones pueden haberse creado después del UPDATE
            const predictionIds = predictions.map(p => p.predictionId).filter(id => id);
            if (predictionIds.length > 0) {
              const predictionsWithCorrections = await this.predictionRepository
                .createQueryBuilder('prediction')
                .leftJoinAndSelect('prediction.corrections', 'corrections')
                .where('prediction.predictionId IN (:...predictionIds)', { predictionIds })
                .getMany();
              
              // Actualizar las predicciones con las correcciones actuales
              predictions = predictions.map(pred => {
                const predWithCorrection = predictionsWithCorrections.find(p => p.predictionId === pred.predictionId);
                if (predWithCorrection && predWithCorrection.corrections && predWithCorrection.corrections.length > 0) {
                  return {
                    ...pred,
                    correction: {
                      correctedPrediction: predWithCorrection.corrections[0].correctedPrediction,
                      observations: predWithCorrection.corrections[0].observations,
                      correctedDate: predWithCorrection.corrections[0].correctedDate,
                    }
                  };
                }
                return pred;
              });
            }
          }
          // Fallback: si solo hay addedPredictions, usar esas
          else if (newValueData.addedPredictions && Array.isArray(newValueData.addedPredictions)) {
            predictions = newValueData.addedPredictions;
            predictionsCount = newValueData.predictionsCount || 0;
            
            // También cargar correcciones para addedPredictions
            const predictionIds = predictions.map(p => p.predictionId).filter(id => id);
            if (predictionIds.length > 0) {
              const predictionsWithCorrections = await this.predictionRepository
                .createQueryBuilder('prediction')
                .leftJoinAndSelect('prediction.corrections', 'corrections')
                .where('prediction.predictionId IN (:...predictionIds)', { predictionIds })
                .getMany();
              
              predictions = predictions.map(pred => {
                const predWithCorrection = predictionsWithCorrections.find(p => p.predictionId === pred.predictionId);
                if (predWithCorrection && predWithCorrection.corrections && predWithCorrection.corrections.length > 0) {
                  return {
                    ...pred,
                    correction: {
                      correctedPrediction: predWithCorrection.corrections[0].correctedPrediction,
                      observations: predWithCorrection.corrections[0].observations,
                      correctedDate: predWithCorrection.corrections[0].correctedDate,
                    }
                  };
                }
                return pred;
              });
            }
          }
        }
        // Si no hay predicciones guardadas, obtener todas las actuales del resultado
        else {
          const resultWithPredictions = await this.resultRepository.findOne({
            where: { resultId: trace.entityId },
            relations: ['predictions', 'predictions.corrections'],
          });
          if (resultWithPredictions?.predictions) {
            predictions = resultWithPredictions.predictions.map(pred => ({
              predictionId: pred.predictionId,
              prediction: pred.prediction,
              confidencePercentage: pred.confidencePercentage,
              imagePath: pred.imagePath,
              imageUrl: pred.imagePath ? `${apiBaseUrl}/api/v1/files/predictions/${pred.imagePath}` : undefined,
              dilution: pred.dilution,
              correction: pred.corrections && pred.corrections.length > 0 ? {
                correctedPrediction: pred.corrections[0].correctedPrediction,
                observations: pred.corrections[0].observations,
                correctedDate: pred.corrections[0].correctedDate,
              } : undefined,
            }));
            predictionsCount = predictions.length;
          }
        }
      } catch (error) {
        console.error('Error parsing predictions from traceability:', error);
        // Si falla el parsing, obtener predicciones actuales del resultado
        const resultWithPredictions = await this.resultRepository.findOne({
          where: { resultId: trace.entityId },
          relations: ['predictions', 'predictions.corrections'],
        });
        if (resultWithPredictions?.predictions) {
          predictions = resultWithPredictions.predictions.map(pred => ({
            predictionId: pred.predictionId,
            prediction: pred.prediction,
            confidencePercentage: pred.confidencePercentage,
            imagePath: pred.imagePath,
            imageUrl: pred.imagePath ? `${apiBaseUrl}/api/v1/files/predictions/${pred.imagePath}` : undefined,
            dilution: pred.dilution,
            correction: pred.corrections && pred.corrections.length > 0 ? {
              correctedPrediction: pred.corrections[0].correctedPrediction,
              observations: pred.corrections[0].observations,
              correctedDate: pred.corrections[0].correctedDate,
            } : undefined,
          }));
          predictionsCount = predictions.length;
        }
      }
      
      // Extraer información adicional para cuando se agregaron nuevas predicciones
      let addedPredictions: any[] = [];
      let newPredictionsAdded = 0;
      let originalResultDateTime: Date | undefined;
      
      try {
        const newValueData = trace.newValue ? JSON.parse(trace.newValue) : null;
        if (newValueData?.newPredictionsAdded && newValueData?.addedPredictions) {
          newPredictionsAdded = newValueData.newPredictionsAdded;
          addedPredictions = newValueData.addedPredictions || [];
          
          // IMPORTANTE: Cargar correcciones actuales para las predicciones agregadas
          const predictionIds = addedPredictions.map(p => p.predictionId).filter(id => id);
          if (predictionIds.length > 0) {
            const predictionsWithCorrections = await this.predictionRepository
              .createQueryBuilder('prediction')
              .leftJoinAndSelect('prediction.corrections', 'corrections')
              .where('prediction.predictionId IN (:...predictionIds)', { predictionIds })
              .getMany();
            
            // Actualizar addedPredictions con las correcciones actuales
            addedPredictions = addedPredictions.map(pred => {
              const predWithCorrection = predictionsWithCorrections.find(p => p.predictionId === pred.predictionId);
              if (predWithCorrection && predWithCorrection.corrections && predWithCorrection.corrections.length > 0) {
                return {
                  ...pred,
                  correction: {
                    correctedPrediction: predWithCorrection.corrections[0].correctedPrediction,
                    observations: predWithCorrection.corrections[0].observations,
                    correctedDate: predWithCorrection.corrections[0].correctedDate,
                  }
                };
              }
              return pred;
            });
          }
          
          // Obtener la fecha de creación original del resultado (primer registro de trazabilidad)
          const firstTrace = await this.traceabilityRepository.findOne({
            where: {
              entityType: EntityType.RESULT,
              entityId: trace.entityId,
              activityType: ActivityType.CREATE,
            },
            order: { dateAndHour: 'ASC' },
          });
          
          if (firstTrace) {
            originalResultDateTime = firstTrace.dateAndHour;
          }
        }
      } catch (error) {
        console.error('Error extracting added predictions info:', error);
      }
      
      resultInfo = {
        resultId: result.resultId,
        status: result.status,
        dateAndHour: result.dateAndHour,
        observations: result.observations,
        predictionsCount,
        predictions,
        newPredictionsAdded,
        addedPredictions,
        originalResultDateTime,
      };
      
      // Obtener información del paciente asociado al resultado
      // Primero intentar desde la relación ya cargada
      if (result.patient) {
        patientInfo = {
          patientId: result.patient.patientId,
          fullName: result.patient.fullName,
          documentType: result.patient.documentType,
          documentNumber: result.patient.documentNumber,
          gender: result.patient.gender,
          birthDate: result.patient.birthDate,
          email: result.patient.email,
          phonePrefix: result.patient.phonePrefix,
          phoneNumber: result.patient.phoneNumber,
        };
      } 
      // Si no está cargada, hacer consulta adicional
      else {
        const patient = await this.patientRepository.findOne({
          where: { patientId: result.patientId },
        });
        if (patient) {
          patientInfo = {
            patientId: patient.patientId,
            fullName: patient.fullName,
            documentType: patient.documentType,
            documentNumber: patient.documentNumber,
            gender: patient.gender,
            birthDate: patient.birthDate,
            email: patient.email,
            phonePrefix: patient.phonePrefix,
            phoneNumber: patient.phoneNumber,
          };
        }
      }
    }
  } else if (trace.entityType === EntityType.CORRECTION) {
    // Para correcciones, obtener las predicciones asociadas con sus imágenes
    const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:8001';
    
    // Intentar obtener el resultId y corrections del newValue
    let predictions: any[] = [];
    let resultId: number | undefined;
    
    try {
      const newValueData = trace.newValue ? JSON.parse(trace.newValue) : null;
      
      // Extraer el resultId del newValue
      if (newValueData?.resultId) {
        resultId = newValueData.resultId;
      }
      
      if (newValueData?.corrections && Array.isArray(newValueData.corrections)) {
        // Es una corrección consolidada con múltiples correcciones
        // Obtener las predicciones correspondientes
        for (const corrData of newValueData.corrections) {
          const pred = await this.predictionRepository.findOne({
            where: { predictionId: corrData.predictionId },
          });
          
          if (pred) {
            predictions.push({
              predictionId: pred.predictionId,
              prediction: corrData.originalPrediction || pred.prediction,
              confidencePercentage: corrData.confidencePercentage || pred.confidencePercentage,
              imagePath: corrData.imagePath || pred.imagePath,
              imageUrl: corrData.imagePath 
                ? `${apiBaseUrl}/api/v1/files/predictions/${corrData.imagePath}` 
                : pred.imagePath 
                  ? `${apiBaseUrl}/api/v1/files/predictions/${pred.imagePath}` 
                  : undefined,
              dilution: corrData.dilution || pred.dilution,
              correction: {
                correctedPrediction: corrData.correctedPrediction,
                observations: corrData.observations,
              },
            });
          }
        }
      } else if (newValueData?.predictionId) {
        // Es una corrección individual antigua
        const pred = await this.predictionRepository.findOne({
          where: { predictionId: newValueData.predictionId },
          relations: ['result'],
        });
        
        if (pred) {
          // Obtener el resultId de la predicción
          if (pred.result) {
            resultId = pred.result.resultId;
          }
          
          predictions = [{
            predictionId: pred.predictionId,
            prediction: newValueData.originalPrediction || pred.prediction,
            confidencePercentage: pred.confidencePercentage,
            imagePath: pred.imagePath,
            imageUrl: pred.imagePath ? `${apiBaseUrl}/api/v1/files/predictions/${pred.imagePath}` : undefined,
            dilution: pred.dilution,
            correction: {
              correctedPrediction: newValueData.correctedPrediction,
              observations: newValueData.observations,
            },
          }];
        }
      }
    } catch (error) {
      console.error('Error parsing corrections from traceability:', error);
    }

    if (predictions.length > 0) {
      resultInfo = {
        resultId: resultId,
        status: undefined,
        dateAndHour: undefined,
        observations: undefined,
        predictionsCount: predictions.length,
        predictions,
      };
    }
    
    // Obtener información completa del paciente desde el newValue o desde la BD
    try {
      const newValueData = trace.newValue ? JSON.parse(trace.newValue) : null;
      
      // Intentar primero desde el newValue (información guardada en trazabilidad)
      if (newValueData?.patientId) {
        patientInfo = {
          patientId: newValueData.patientId,
          fullName: newValueData.patientFullName,
          documentType: newValueData.patientDocumentType,
          documentNumber: newValueData.patientDocumentNumber,
          gender: newValueData.patientGender,
          birthDate: newValueData.patientBirthDate,
          email: newValueData.patientEmail,
          phonePrefix: newValueData.patientPhonePrefix,
          phoneNumber: newValueData.patientPhoneNumber,
        };
      }
      // Si no está en newValue, buscar por resultId
      else if (resultId) {
        const result = await this.resultRepository.findOne({
          where: { resultId },
          relations: ['patient'],
        });
        
        if (result?.patient) {
          patientInfo = {
            patientId: result.patient.patientId,
            fullName: result.patient.fullName,
            documentType: result.patient.documentType,
            documentNumber: result.patient.documentNumber,
            gender: result.patient.gender,
            birthDate: result.patient.birthDate,
            email: result.patient.email,
            phonePrefix: result.patient.phonePrefix,
            phoneNumber: result.patient.phoneNumber,
          };
        }
      }
    } catch (error) {
      console.error('Error getting patient info for correction:', error);
    }
  }
  
  // 4. Detalles de la Actividad (cambios de campos)
  const fieldChanges = await this.getFieldChanges(trace);

  return {
    traceabilityId: trace.traceabilityId,
    generalInfo,
      userInfo,
      entityType: trace.entityType,
      entityTypeLabel: this.getEntityTypeLabel(trace.entityType),
      patientInfo,
      affectedUserInfo,
      resultInfo,
      fieldChanges,
    };
  }

  /**
   * Obtiene los cambios de campos para una trazabilidad
   * @param trace - Entidad de trazabilidad
   * @returns Array de cambios de campos
   */
  private async getFieldChanges(trace: Traceability): Promise<FieldChangeDto[]> {
    // Si es una actualización con campo específico (UPDATE tradicional)
    if (trace.activityType === ActivityType.UPDATE && trace.fieldChanged) {
      return [{
        fieldName: trace.fieldChanged,
        fieldLabel: getFieldLabel(trace.fieldChanged),
        previousValue: trace.previousValue || '',
        newValue: trace.newValue || '',
      }];
    }

    // Si es una actualización consolidada (UPDATE sin fieldChanged)
    if (trace.activityType === ActivityType.UPDATE && !trace.fieldChanged && trace.previousValue && trace.newValue) {
      try {
        const previousData = JSON.parse(trace.previousValue);
        const newData = JSON.parse(trace.newValue);
        const changes: FieldChangeDto[] = [];

        // Extraer metadata de nombres de archivos si existe
        const dilutionMetadata = newData._dilutionMetadata || {};

        // Lista de campos que NO queremos mostrar en "Detalles de la Actividad"
        const excludedFields = [
          // Campos del paciente (se muestran en sección "Información del Paciente")
          'patientId',
          'patientFullName',
          'patientDocumentType',
          'patientDocumentNumber',
          'patientGender',
          'patientBirthDate',
          'patientEmail',
          'patientPhonePrefix',
          'patientPhoneNumber',
          // Datos internos y de metadata
          'predictions',
          'addedPredictions',
          '_dilutionMetadata',
        ];

        // Detectar cambios entre previousData y newData
        const allKeys = new Set([...Object.keys(previousData), ...Object.keys(newData)]);
        
        for (const key of allKeys) {
          // Ignorar campos que no queremos mostrar
          if (excludedFields.includes(key)) {
            continue;
          }

          const prevValue = previousData[key];
          const newValue = newData[key];

          // Si los valores son diferentes, registrar el cambio
          if (JSON.stringify(prevValue) !== JSON.stringify(newValue)) {
            // Para campos de dilución dinámicos, usar el nombre de archivo desde metadata
            let fieldLabel = getFieldLabel(key);
            if (key.startsWith('dilutionUpdated_') && dilutionMetadata[key]) {
              fieldLabel = `Dilución modificada - ${dilutionMetadata[key]}`;
            }

            changes.push({
              fieldName: key,
              fieldLabel: fieldLabel,
              previousValue: prevValue != null ? String(prevValue) : '',
              newValue: newValue != null ? String(newValue) : '',
            });
          }
        }

        return changes;
      } catch (error) {
        console.error('Error parsing consolidated update data:', error);
        return [];
      }
    }

    // Si es una creación, mostrar todos los valores nuevos
    if (trace.activityType === ActivityType.CREATE && trace.newValue) {
      try {
        const data = JSON.parse(trace.newValue);
        const changes: FieldChangeDto[] = [];
        
        // Lista de campos que NO queremos mostrar en "Detalles de la Actividad"
        // porque ya se muestran en otras secciones del modal
        const excludedFields = [
          'predictions',           // Se muestra en sección de Predicciones
          'corrections',           // Se muestra en sección de Correcciones
          'addedPredictions',      // Se muestra en sección de Predicciones
          '_dilutionMetadata',     // Metadata interna
          'previousResultStatus',  // Lo manejamos especialmente abajo
          // Campos del paciente (se muestran en sección "Información del Paciente")
          'patientId',
          'patientFullName',
          'patientDocumentType',
          'patientDocumentNumber',
          'patientGender',
          'patientBirthDate',
          'patientEmail',
          'patientPhonePrefix',
          'patientPhoneNumber',
        ];
        
        // Si hay un cambio de estado del resultado (en correcciones)
        if (data.previousResultStatus && data.resultStatus) {
          changes.push({
            fieldName: 'resultStatus',
            fieldLabel: getFieldLabel('resultStatus'),
            previousValue: data.previousResultStatus,
            newValue: data.resultStatus,
          });
        }
        
        // Agregar el resto de campos
        const otherChanges = Object.entries(data)
          .filter(([key]) => !excludedFields.includes(key))
          .map(([key, value]) => ({
            fieldName: key,
            fieldLabel: getFieldLabel(key),
            previousValue: '',
            newValue: String(value),
          }));
        
        changes.push(...otherChanges);
        return changes;
      } catch (error) {
        return [];
      }
    }

    // Si es una eliminación, mostrar todos los valores anteriores
    if (trace.activityType === ActivityType.DELETE && trace.previousValue) {
      try {
        const data = JSON.parse(trace.previousValue);
        return Object.entries(data).map(([key, value]) => ({
          fieldName: key,
          fieldLabel: getFieldLabel(key),
          previousValue: String(value),
          newValue: '',
        }));
      } catch (error) {
        return [];
      }
    }

    return [];
  }

  /**
   * Obtiene la etiqueta legible del tipo de actividad
   * @param activityType - Tipo de actividad
   * @returns Etiqueta en español
   */
  private getActivityTypeLabel(activityType: string): string {
    const choice = ACTIVITY_TYPE_CHOICES.find(c => c.value === activityType);
    return choice?.label || activityType;
  }

  /**
   * Obtiene la etiqueta legible del tipo de entidad
   * @param entityType - Tipo de entidad
   * @returns Etiqueta en español
   */
  private getEntityTypeLabel(entityType: string): string {
    const choice = ENTITY_TYPE_CHOICES.find(c => c.value === entityType);
    return choice?.label || entityType;
  }
}
