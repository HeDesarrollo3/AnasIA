/**
 * Servicio principal para gestión de resultados médicos
 * 
 * Funcionalidades principales:
 * - Lectura de resultados con restricciones por rol
 * - Creación de resultados con múltiples predicciones y archivos
 * - Actualización de resultados (solo status y observations)
 * - Gestión de correcciones de resultados
 * - Búsquedas con filtros por estado y usuario
 * - Validaciones de existencia de paciente y usuario
 * - Paginación de resultados
 * - Control de acceso basado en roles
 * - Gestión de archivos de imágenes
 * 
 * Reglas de negocio:
 * - Usuarios ESTANDAR solo ven/modifican sus propios resultados (excepto PENDING que ven todos)
 * - Usuarios ADMIN ven/modifican todos los resultados
 * - dateAndHour se genera automáticamente
 * - Solo se pueden actualizar status y observations
 * - No se permite eliminar resultados (trazabilidad médica)
 * - Los archivos de imagen se gestionan transaccionalmente (rollback en caso de error)
 * - Las correcciones actualizan automáticamente el estado del resultado a CORRECTED
 * 
 * Métodos de búsqueda:
 * - findAllPaginated(): Lista paginada con filtros por status
 * - findByIdDetailed(): Busca por ID con datos completos (paciente, usuario, predicciones)
 * 
 * Métodos de escritura:
 * - createBatchWithFiles(): Crea resultado con predicciones y archivos
 * - addPredictionsToResult(): Agrega predicciones a resultado existente
 * - update(): Actualiza status y/u observations
 * 
 * Métodos de correcciones:
 * - createCorrection(): Crea una corrección individual (genera trazabilidad separada)
 * - createBatchCorrectionsForExisting(): Crea múltiples correcciones con trazabilidad consolidada
 * - getCorrections(): Obtiene todas las correcciones de un resultado
 * - getLatestCorrection(): Obtiene la última corrección (la vigente)
 */

import { Injectable, Inject, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { plainToClass } from 'class-transformer';
import { Result } from '../../entities/results/result.entity';
import { Patient } from '../../entities/patients/patient.entity';
import { User } from '../../entities/users/users.entity';
import { CorrectedResult } from '../../entities/corrections/corrected-result.entity';
import { Prediction } from '../../entities/predictions/prediction.entity';
import { TraceabilityService } from '../traceability/traceability.service';
import { FilesService } from '../files/files.service';
import { EntityType } from '../../entities/traceabilities/traceability.types';
import { UpdateResultDto } from '../../DTOs/results/update-result.dto';
import { ResultListDto } from '../../DTOs/results/result-list.dto';
import { ResultDetailDto } from '../../DTOs/results/result-detail.dto';
import { ResultCreatedDto } from '../../DTOs/results/result-created.dto';
import { CreateCorrectionDto } from '../../DTOs/results/create-correction.dto';
import { CreateBatchCorrectionsExistingDto } from '../../DTOs/results/create-batch-corrections-existing.dto';
import { CorrectionDetailDto } from '../../DTOs/results/correction-detail.dto';
import { PaginatedResponseDto } from '../../DTOs/results/pagination-query.dto';
import { CreateBatchResultsWithFilesDto } from '../../DTOs/results/create-batch-results-with-files.dto';
import { CreateBatchResultsWithCorrectionsDto } from '../../DTOs/results/create-batch-results-with-corrections.dto';
import { AddPredictionsToResultDto } from '../../DTOs/results/add-predictions-to-result.dto';
import { ResultStatisticsDto } from '../../DTOs/results/result-statistics.dto';
import { ResultStatus, PredictionClass } from '../../entities/results/result.types';
import { UserRole } from '../../entities/users/usuario.types';
import { formatDilution, extractShortFilename } from '../../common/utils/format.utils';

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
    @Inject('PREDICTION_REPOSITORY')
    private predictionRepository: Repository<Prediction>,
    private traceabilityService: TraceabilityService,
    private filesService: FilesService,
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
      .leftJoinAndSelect('result.user', 'user')
      .leftJoin('result.predictions', 'predictions')
      .select([
        'result.resultId',
        'result.dateAndHour',
        'result.status',
        'patient.patientId',
        'patient.fullName',
        'patient.documentType',
        'patient.documentNumber',
        'patient.email',
        'patient.phoneNumber',
        'patient.phonePrefix',
        'user.userId',
        'user.fullName',
        'user.username',
      ])
      .addSelect('COUNT(predictions.predictionId)', 'predictionsCount')
      .groupBy('result.resultId')
      .addGroupBy('result.dateAndHour')
      .addGroupBy('result.status')
      .addGroupBy('patient.patientId')
      .addGroupBy('patient.fullName')
      .addGroupBy('patient.documentType')
      .addGroupBy('patient.documentNumber')
      .addGroupBy('patient.email')
      .addGroupBy('patient.phoneNumber')
      .addGroupBy('patient.phonePrefix')
      .addGroupBy('user.userId')
      .addGroupBy('user.fullName')
      .addGroupBy('user.username');

      // Filtrar por status si se proporciona
      if (status) {
        queryBuilder.where('result.status = :status', { status });
      }

      // Restricción por rol:
      // - Para resultados PENDING, TODOS los usuarios ven TODOS los resultados
      // - Para otros estados, ESTANDAR solo ve sus propios resultados
      if (currentUserRole === UserRole.ESTANDAR && status !== ResultStatus.PENDING) {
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
        status: result.status,
        patient: {
          patientId: result.patient.patientId,
          fullName: result.patient.fullName,
          documentType: result.patient.documentType,
          documentNumber: result.patient.documentNumber,
          email: result.patient.email,
          phoneNumber: result.patient.phoneNumber,
          phonePrefix: result.patient.phonePrefix,
        },
        user: {
          userId: result.user.userId,
          fullName: result.user.fullName,
          username: result.user.username,
        },
        predictionsCount: result.predictions?.length || 0,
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
        .leftJoinAndSelect('result.predictions', 'predictions')
        .where('result.resultId = :id', { id })
        .getOne();

      if (!result) {
        throw new NotFoundException(`Resultado con ID ${id} no encontrado`);
      }

      // Restricción: ESTANDAR solo puede ver sus propios resultados
      if (currentUserRole === UserRole.ESTANDAR && result.userId !== currentUserId) {
        throw new ForbiddenException('No tienes permiso para acceder a este resultado');
      }

      // Mapear a DTO
      const detailData = {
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
        user: {
          userId: result.user.userId,
          fullName: result.user.fullName,
          position: result.user.position,
        },
        predictions: result.predictions?.map(pred => ({
          predictionId: pred.predictionId,
          prediction: pred.prediction,
          confidencePercentage: pred.confidencePercentage,
          imagePath: pred.imagePath,
          dilution: pred.dilution,
        })) || [],
      };

      // Usar class-transformer para aplicar decoradores @Exclude y @Transform (incluyendo imageUrl)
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
   * Crea un resultado con múltiples predicciones Y archivos de imagen
   *
   * Flujo:
   * 1. Valida paciente y usuario
   * 2. Guarda archivos de imagen en disco
   * 3. Crea resultado principal
   * 4. Crea predicciones asociadas con imagePath de archivos guardados
   * 5. Registra trazabilidad
   * 6. Si algo falla, hace rollback eliminando archivos guardados
   *
   * IMPORTANTE:
   * - El número de archivos debe coincidir con el número de predicciones
   * - El orden de los archivos debe coincidir con el orden de las predicciones
   * - Si falla, los archivos guardados se eliminan (rollback)
   *
   * @param createBatchDto Datos del resultado y predicciones (sin imagePath)
   * @param files Archivos de imagen subidos por el usuario
   * @param currentUserId ID del usuario que crea el resultado
   * @param currentUserRole Rol del usuario (para permisos futuros)
   * @returns Resultado creado con ID y fecha
   * @throws BadRequestException si faltan datos o archivos
   */
  async createBatchWithFiles(
    createBatchDto: CreateBatchResultsWithFilesDto | CreateBatchResultsWithCorrectionsDto,
    files: Express.Multer.File[],
    currentUserId: number,
    currentUserRole: UserRole,
  ): Promise<ResultCreatedDto> {
    const savedFilenames: string[] = [];

    try {
      // Validar que el número de archivos coincida con el número de predicciones
      if (files.length !== createBatchDto.predictions.length) {
        throw new BadRequestException(
          `El número de archivos (${files.length}) debe coincidir con el número de predicciones (${createBatchDto.predictions.length})`
        );
      }

      // Validar que el paciente existe
      const patient = await this.patientRepository.findOne({
        where: { patientId: createBatchDto.patientId },
      });

      if (!patient) {
        throw new BadRequestException(
          `El paciente con ID ${createBatchDto.patientId} no existe`
        );
      }

      // Validar que el usuario existe
      const user = await this.userRepository.findOne({
        where: { userId: createBatchDto.userId },
      });

      if (!user) {
        throw new BadRequestException(
          `El usuario con ID ${createBatchDto.userId} no existe`
        );
      }

      // Verificar si hay correcciones
      const hasCorrections = 'corrections' in createBatchDto && 
                            createBatchDto.corrections && 
                            createBatchDto.corrections.length > 0;

      // Guardar todos los archivos de imagen
      console.log(`Guardando ${files.length} archivos de imagen...`);
      const filenames = await this.filesService.savePredictionImages(files);
      savedFilenames.push(...filenames);
      console.log(`Archivos guardados exitosamente:`, filenames);

      // Determinar el status del resultado
      // Si hay correcciones, el status debe ser CORRECTED
      const finalStatus = hasCorrections 
        ? ResultStatus.CORRECTED 
        : (createBatchDto.status || ResultStatus.PENDING);

      // Crear el resultado principal
      const newResult = this.resultRepository.create({
        status: finalStatus,
        observations: createBatchDto.observations,
        patientId: createBatchDto.patientId,
        userId: createBatchDto.userId,
      });

      const savedResult = await this.resultRepository.save(newResult);

      // Crear cada predicción asociada al resultado con su archivo correspondiente
      const createdPredictions: Prediction[] = [];
      for (let i = 0; i < createBatchDto.predictions.length; i++) {
        const predictionData = createBatchDto.predictions[i];
        const filename = filenames[i];

        const newPrediction = this.predictionRepository.create({
          prediction: predictionData.prediction,
          confidencePercentage: predictionData.confidencePercentage,
          imagePath: filename, // Usar el nombre del archivo guardado
          dilution: predictionData.dilution,
          resultId: savedResult.resultId,
        });
        const savedPrediction = await this.predictionRepository.save(newPrediction);
        createdPredictions.push(savedPrediction);
      }

      // Si hay correcciones, crearlas ahora que las predicciones están guardadas
      // pero NO registrar la trazabilidad aún
      let correctionsData: any[] = [];
      if (hasCorrections && 'corrections' in createBatchDto && createBatchDto.corrections) {
        const result = await this.createBatchCorrections(
          createBatchDto.corrections,
          createdPredictions,
          currentUserId,
          savedResult.resultId
        );
        correctionsData = result.correctionsData;
        console.log(`${createBatchDto.corrections.length} correcciones creadas`);
      }

      // Obtener el resultado completo de la BD
      const resultWithTransformedDate = await this.resultRepository.findOne({
        where: { resultId: savedResult.resultId },
      });

      if (!resultWithTransformedDate) {
        throw new Error('Error al recuperar el resultado creado');
      }

      // Generar URLs de las imágenes para la trazabilidad
      const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:8001';
      const predictionsInfo = createdPredictions.map(pred => ({
        predictionId: pred.predictionId,
        prediction: pred.prediction,
        confidencePercentage: pred.confidencePercentage,
        imagePath: pred.imagePath,
        imageUrl: pred.imagePath ? `${apiBaseUrl}/api/v1/files/predictions/${pred.imagePath}` : undefined,
        dilution: pred.dilution,
      }));

      // Registrar trazabilidad del RESULTADO (incluyendo correcciones si las hay)
      await this.traceabilityService.logCreate(
        EntityType.RESULT,
        resultWithTransformedDate.resultId,
        currentUserId,
        {
          status: resultWithTransformedDate.status,
          dateAndHour: resultWithTransformedDate.dateAndHour,
          observations: resultWithTransformedDate.observations,
          patientId: patient.patientId,
          patientFullName: patient.fullName,
          patientDocumentType: patient.documentType,
          patientDocumentNumber: patient.documentNumber,
          patientGender: patient.gender,
          patientBirthDate: patient.birthDate,
          patientEmail: patient.email,
          patientPhonePrefix: patient.phonePrefix,
          patientPhoneNumber: patient.phoneNumber,
          predictionsCount: createBatchDto.predictions.length,
          correctionsCount: hasCorrections && 'corrections' in createBatchDto && createBatchDto.corrections 
            ? createBatchDto.corrections.length 
            : 0,
          // Guardar las predicciones específicas creadas en esta acción
          predictions: predictionsInfo,
          // Incluir las correcciones en el mismo registro de trazabilidad
          ...(correctionsData.length > 0 && { corrections: correctionsData }),
        },
      );

      console.log(`Resultado ${savedResult.resultId} creado exitosamente con ${filenames.length} archivos`);

      // Retornar el resultado creado
      return {
        resultId: resultWithTransformedDate.resultId,
        dateAndHour: resultWithTransformedDate.dateAndHour,
        observations: resultWithTransformedDate.observations || null,
        status: resultWithTransformedDate.status,
      };
    } catch (error) {
      // Rollback: Si algo falla, eliminar archivos guardados
      if (savedFilenames.length > 0) {
        console.error('Error creando resultado, eliminando archivos guardados...');
        await this.filesService.deletePredictionImages(savedFilenames);
      }

      if (error instanceof BadRequestException) {
        throw error;
      }
      console.error('Error creating batch results with files:', error);
      throw error;
    }
  }

  /**
   * Agrega nuevas predicciones con archivos a un resultado existente
   * 
   * Flujo:
   * 1. Valida que el resultado exista
   * 2. Valida permisos (ESTANDAR solo puede agregar a sus propios resultados)
   * 3. Guarda nuevos archivos de imagen
   * 4. Crea nuevas predicciones asociadas al resultado
   * 5. Actualiza diluciones de predicciones existentes si se especificaron
   * 6. Actualiza observaciones del resultado si se especificaron
   * 7. Registra trazabilidad
   * 
   * @param resultId ID del resultado existente
   * @param addPredictionsDto Datos de las nuevas predicciones y actualizaciones
   * @param files Archivos de imagen de las nuevas predicciones
   * @param currentUserId ID del usuario que realiza la acción
   * @param currentUserRole Rol del usuario
   * @returns Resultado actualizado con todas las predicciones
   */
  async addPredictionsToResult(
    resultId: number,
    addPredictionsDto: AddPredictionsToResultDto,
    files: Express.Multer.File[],
    currentUserId: number,
    currentUserRole: UserRole,
  ): Promise<ResultDetailDto> {
    const savedFilenames: string[] = [];

    try {
      // 1. Verificar que el resultado existe
      const result = await this.resultRepository.findOne({
        where: { resultId },
        relations: ['predictions', 'patient'],
      });

      if (!result) {
        throw new NotFoundException(`Resultado con ID ${resultId} no encontrado`);
      }

      // 2. Validar permisos
      if (currentUserRole === UserRole.ESTANDAR && result.userId !== currentUserId) {
        throw new ForbiddenException('No tienes permiso para modificar este resultado');
      }

      // 3. Validar que el número de archivos coincida con las nuevas predicciones
      if (files.length !== addPredictionsDto.newPredictions.length) {
        throw new BadRequestException(
          `El número de archivos (${files.length}) debe coincidir con el número de nuevas predicciones (${addPredictionsDto.newPredictions.length})`
        );
      }

      // 4. Guardar nuevos archivos
      console.log(`Guardando ${files.length} nuevos archivos de imagen...`);
      const filenames = await this.filesService.savePredictionImages(files);
      savedFilenames.push(...filenames);
      console.log(`Archivos guardados exitosamente:`, filenames);

      // 5. Crear nuevas predicciones
      for (let i = 0; i < addPredictionsDto.newPredictions.length; i++) {
        const predictionData = addPredictionsDto.newPredictions[i];
        const filename = filenames[i];

        const newPrediction = this.predictionRepository.create({
          prediction: predictionData.prediction,
          confidencePercentage: predictionData.confidencePercentage,
          imagePath: filename,
          dilution: predictionData.dilution,
          resultId: resultId,
        });
        await this.predictionRepository.save(newPrediction);
      }

      // 6. Actualizar diluciones de predicciones existentes si se especificaron
      const dilutionChanges: Array<{ predictionId: number; oldDilution: string; newDilution: string; imagePath: string }> = [];
      if (addPredictionsDto.updatedDilutions && addPredictionsDto.updatedDilutions.length > 0) {
        for (const update of addPredictionsDto.updatedDilutions) {
          // Verificar que la predicción pertenece a este resultado
          const prediction = await this.predictionRepository.findOne({
            where: { 
              predictionId: update.predictionId,
              resultId: resultId 
            },
          });

          if (prediction) {
            // Guardar la dilución anterior con el path de la imagen
            dilutionChanges.push({
              predictionId: prediction.predictionId,
              oldDilution: prediction.dilution,
              newDilution: update.dilution,
              imagePath: prediction.imagePath, // Incluir la ruta de la imagen
            });
            
            // Actualizar la dilución
            await this.predictionRepository.update(
              update.predictionId,
              { dilution: update.dilution }
            );
          }
        }
      }

      // 7. Actualizar observaciones y/o status del resultado si se especificaron
      const updateData: any = {};
      if (addPredictionsDto.observations !== undefined) {
        updateData.observations = addPredictionsDto.observations;
      }
      if (addPredictionsDto.status !== undefined) {
        updateData.status = addPredictionsDto.status;
      }
      
      if (Object.keys(updateData).length > 0) {
        await this.resultRepository.update(resultId, updateData);
      }

      // 8. Obtener TODAS las predicciones del resultado (anteriores + nuevas) para la trazabilidad
      // IMPORTANTE: Incluir las correcciones asociadas para mostrarlas en el modal
      const allPredictions = await this.predictionRepository.find({
        where: { resultId },
        relations: ['corrections'],
        order: { predictionId: 'ASC' },
      });

      // Generar URLs de TODAS las imágenes e incluir correcciones si existen
      const apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:8001';
      const allPredictionsInfo = allPredictions.map(pred => ({
        predictionId: pred.predictionId,
        prediction: pred.prediction,
        confidencePercentage: pred.confidencePercentage,
        imagePath: pred.imagePath,
        imageUrl: pred.imagePath ? `${apiBaseUrl}/api/v1/files/predictions/${pred.imagePath}` : undefined,
        dilution: pred.dilution,
        // Incluir corrección si existe
        correction: pred.corrections && pred.corrections.length > 0 ? {
          correctedPrediction: pred.corrections[0].correctedPrediction,
          observations: pred.corrections[0].observations,
          correctedDate: pred.corrections[0].correctedDate,
        } : undefined,
      }));

      // Las últimas N predicciones son las nuevas que acabamos de agregar
      const newPredictionsInfo = allPredictionsInfo.slice(-addPredictionsDto.newPredictions.length);

      // 9. Registrar trazabilidad consolidada en un único registro
      const previousValues: any = {
        predictionsCount: result.predictions?.length || 0,
        observations: result.observations,
        status: result.status,
        // Datos del paciente (sin cambios)
        patientId: result.patient?.patientId,
        patientFullName: result.patient?.fullName,
        patientDocumentType: result.patient?.documentType,
        patientDocumentNumber: result.patient?.documentNumber,
        patientGender: result.patient?.gender,
        patientBirthDate: result.patient?.birthDate,
        patientEmail: result.patient?.email,
        patientPhonePrefix: result.patient?.phonePrefix,
        patientPhoneNumber: result.patient?.phoneNumber,
      };

      const newValues: any = {
        predictionsCount: (result.predictions?.length || 0) + addPredictionsDto.newPredictions.length,
        observations: addPredictionsDto.observations !== undefined ? addPredictionsDto.observations : result.observations,
        status: addPredictionsDto.status !== undefined ? addPredictionsDto.status : result.status,
        newPredictionsAdded: addPredictionsDto.newPredictions.length,
        // Guardar TODAS las predicciones del resultado (para mostrarlas en el modal)
        predictions: allPredictionsInfo,
        // Guardar las predicciones específicas que se agregaron en esta acción (para referencia)
        addedPredictions: newPredictionsInfo,
        // Datos del paciente (sin cambios, mantener los mismos)
        patientId: result.patient?.patientId,
        patientFullName: result.patient?.fullName,
        patientDocumentType: result.patient?.documentType,
        patientDocumentNumber: result.patient?.documentNumber,
        patientGender: result.patient?.gender,
        patientBirthDate: result.patient?.birthDate,
        patientEmail: result.patient?.email,
        patientPhonePrefix: result.patient?.phonePrefix,
        patientPhoneNumber: result.patient?.phoneNumber,
      };

      // Metadata para campos dinámicos (nombres de archivos para diluciones)
      const dilutionMetadata: Record<string, string> = {};

      // Agregar campos dinámicos para cada cambio de dilución (campos separados)
      dilutionChanges.forEach((change, index) => {
        const shortFilename = extractShortFilename(change.imagePath);
        const fieldKey = `dilutionUpdated_${index}`; // Campo único por cada cambio
        
        // Guardar metadata del nombre de archivo
        dilutionMetadata[fieldKey] = shortFilename;
        
        previousValues[fieldKey] = formatDilution(change.oldDilution);
        newValues[fieldKey] = formatDilution(change.newDilution);
      });

      // Agregar metadata si hay cambios de dilución
      if (Object.keys(dilutionMetadata).length > 0) {
        newValues._dilutionMetadata = dilutionMetadata;
      }

      // Usar logUpdateConsolidated para crear UN SOLO registro con toda la información
      await this.traceabilityService.logUpdateConsolidated(
        EntityType.RESULT,
        resultId,
        currentUserId,
        previousValues,
        newValues,
      );

      console.log(`Resultado ${resultId} actualizado con ${filenames.length} nuevas predicciones`);

      // 10. Retornar resultado actualizado completo
      return await this.findByIdDetailed(resultId, currentUserId, currentUserRole);
    } catch (error) {
      // Rollback: eliminar archivos guardados
      if (savedFilenames.length > 0) {
        console.error('Error agregando predicciones, eliminando archivos guardados...');
        await this.filesService.deletePredictionImages(savedFilenames);
      }

      if (error instanceof NotFoundException || error instanceof ForbiddenException || error instanceof BadRequestException) {
        throw error;
      }
      console.error('Error adding predictions to result:', error);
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

      // Guardar solo los valores anteriores de los campos que se van a actualizar
      const previousData: Record<string, any> = {};
      for (const key of Object.keys(updateResultDto)) {
        // Solo incluir si el campo tiene un valor definido en updateResultDto
        if (updateResultDto[key] !== undefined && key in result) {
          previousData[key] = result[key];
        }
      }

      // Actualizar solo campos permitidos
      await this.resultRepository.update(id, updateResultDto);

      // Registrar trazabilidad (solo registrará campos que realmente cambiaron)
      await this.traceabilityService.logUpdate(
        EntityType.RESULT,
        id,
        currentUserId!,
        previousData,
        updateResultDto,
      );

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
   * Crea una corrección para una predicción específica
   * Reglas de acceso:
   * - ESTANDAR: Solo puede corregir predicciones de sus propios resultados con status PENDING o CORRECTED
   * - ADMIN: Puede corregir cualquier predicción en cualquier estado
   */
  async createCorrection(
    createCorrectionDto: CreateCorrectionDto,
    currentUserId: number,
    currentUserRole: UserRole,
  ): Promise<CorrectionDetailDto> {
    try {
      // Verificar que la predicción existe y obtener el resultado asociado
      const prediction = await this.predictionRepository.findOne({
        where: { predictionId: createCorrectionDto.predictionId },
        relations: ['result'],
      });

      if (!prediction) {
        throw new NotFoundException(`Predicción con ID ${createCorrectionDto.predictionId} no encontrada`);
      }

      const result = prediction.result;

      // Validar permisos según rol
      if (currentUserRole === UserRole.ESTANDAR) {
        // ESTANDAR solo puede corregir predicciones de sus propios resultados
        if (result.userId !== currentUserId) {
          throw new ForbiddenException('No tienes permiso para corregir esta predicción');
        }

        // ESTANDAR solo puede corregir predicciones de resultados PENDING o CORRECTED
        if (result.status === ResultStatus.VERIFIED) {
          throw new ForbiddenException('No puedes corregir predicciones de un resultado verificado. Solo un administrador puede hacerlo');
        }
      }

      // Crear la corrección
      const newCorrection = this.correctedResultRepository.create({
        predictionId: createCorrectionDto.predictionId,
        correctedPrediction: createCorrectionDto.correctedPrediction,
        observations: createCorrectionDto.observations,
        correctedBy: currentUserId,
      });

      const savedCorrection = await this.correctedResultRepository.save(newCorrection);

      // Actualizar el estado del resultado a CORRECTED si no lo está ya
      if (result.status !== ResultStatus.CORRECTED && result.status !== ResultStatus.VERIFIED) {
        await this.resultRepository.update(result.resultId, { status: ResultStatus.CORRECTED });
      }

      // Registrar trazabilidad de la corrección
      await this.traceabilityService.logCreate(
        EntityType.CORRECTION,
        savedCorrection.correctedResultId,
        currentUserId,
        {
          predictionId: savedCorrection.predictionId,
          originalPrediction: prediction.prediction,
          correctedPrediction: savedCorrection.correctedPrediction,
          observations: savedCorrection.observations,
          resultId: result.resultId,
        },
      );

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
   * Crea múltiples correcciones para predicciones existentes en batch
   * con un ÚNICO registro de trazabilidad consolidado
   * 
   * Este método es similar a createCorrection pero procesa múltiples correcciones
   * y registra toda la actividad en un solo registro de trazabilidad.
   * 
   * Flujo:
   * 1. Valida que todas las predicciones existan
   * 2. Valida permisos del usuario
   * 3. Crea todas las correcciones
   * 4. Actualiza el estado del resultado a CORRECTED si no lo está
   * 5. Registra UN ÚNICO registro de trazabilidad con todas las correcciones
   * 
   * @param createBatchCorrectionsDto - DTO con array de correcciones a crear
   * @param currentUserId - ID del usuario que crea las correcciones
   * @param currentUserRole - Rol del usuario
   * @returns Array de correcciones creadas con detalles completos
   */
  async createBatchCorrectionsForExisting(
    createBatchCorrectionsDto: CreateBatchCorrectionsExistingDto,
    currentUserId: number,
    currentUserRole: UserRole,
  ): Promise<CorrectionDetailDto[]> {
    try {
      const { corrections } = createBatchCorrectionsDto;

      // Validar que hay correcciones
      if (!corrections || corrections.length === 0) {
        throw new BadRequestException('Debe proporcionar al menos una corrección');
      }

      // Obtener todas las predicciones y validar que existen
      const predictionIds = corrections.map(c => c.predictionId);
      const predictions = await this.predictionRepository
        .createQueryBuilder('prediction')
        .leftJoinAndSelect('prediction.result', 'result')
        .where('prediction.predictionId IN (:...predictionIds)', { predictionIds })
        .getMany();

      // Validar que todas las predicciones existen
      if (predictions.length !== predictionIds.length) {
        const foundIds = predictions.map(p => p.predictionId);
        const missingIds = predictionIds.filter(id => !foundIds.includes(id));
        throw new NotFoundException(
          `Predicciones con IDs ${missingIds.join(', ')} no encontradas`
        );
      }

      // Obtener el resultado (todas las predicciones deben ser del mismo resultado)
      const resultIds = [...new Set(predictions.map(p => p.result.resultId))];
      if (resultIds.length > 1) {
        throw new BadRequestException(
          'Todas las correcciones deben pertenecer al mismo resultado'
        );
      }

      const result = predictions[0].result;

      // Validar permisos según rol
      if (currentUserRole === UserRole.ESTANDAR) {
        // ESTANDAR solo puede corregir predicciones de sus propios resultados
        if (result.userId !== currentUserId) {
          throw new ForbiddenException('No tienes permiso para corregir estas predicciones');
        }

        // ESTANDAR solo puede corregir predicciones de resultados PENDING o CORRECTED
        if (result.status === ResultStatus.VERIFIED) {
          throw new ForbiddenException(
            'No puedes corregir predicciones de un resultado verificado. Solo un administrador puede hacerlo'
          );
        }
      }

      // Crear todas las correcciones
      const createdCorrections: CorrectedResult[] = [];
      const correctionsData: any[] = [];

      for (let i = 0; i < corrections.length; i++) {
        const correctionDto = corrections[i];
        const prediction = predictions.find(p => p.predictionId === correctionDto.predictionId);

        if (!prediction) {
          console.warn(`Predicción con ID ${correctionDto.predictionId} no encontrada. Ignorando...`);
          continue;
        }

        // Crear la corrección
        const newCorrection = this.correctedResultRepository.create({
          predictionId: correctionDto.predictionId,
          correctedPrediction: correctionDto.correctedPrediction,
          observations: correctionDto.observations,
          correctedBy: currentUserId,
        });

        const savedCorrection = await this.correctedResultRepository.save(newCorrection);
        createdCorrections.push(savedCorrection);

        // Acumular datos para trazabilidad consolidada
        correctionsData.push({
          correctedResultId: savedCorrection.correctedResultId,
          predictionId: prediction.predictionId,
          imagePath: prediction.imagePath,
          dilution: prediction.dilution,
          originalPrediction: prediction.prediction,
          correctedPrediction: savedCorrection.correctedPrediction,
          confidencePercentage: prediction.confidencePercentage,
          observations: savedCorrection.observations,
        });
      }

      // Capturar el estado anterior ANTES de actualizarlo
      const previousStatus = result.status;

      // Actualizar el estado del resultado a CORRECTED si no lo está ya
      if (result.status !== ResultStatus.CORRECTED && result.status !== ResultStatus.VERIFIED) {
        await this.resultRepository.update(result.resultId, { status: ResultStatus.CORRECTED });
      }

      // Obtener información completa del resultado para trazabilidad
      const fullResult = await this.resultRepository.findOne({
        where: { resultId: result.resultId },
        relations: ['patient', 'user'],
      });

      if (!fullResult) {
        throw new NotFoundException(`Resultado con ID ${result.resultId} no encontrado`);
      }

      // Registrar UN ÚNICO registro de trazabilidad con todas las correcciones
      await this.traceabilityService.logCreate(
        EntityType.CORRECTION,
        result.resultId, // Usamos el resultId como entityId para agrupar
        currentUserId,
        {
          resultId: fullResult.resultId,
          resultStatus: fullResult.status,
          previousResultStatus: previousStatus, // Estado anterior
          resultDateAndHour: fullResult.dateAndHour,
          resultObservations: fullResult.observations,
          patientId: fullResult.patient.patientId,
          patientFullName: fullResult.patient.fullName,
          patientDocumentType: fullResult.patient.documentType,
          patientDocumentNumber: fullResult.patient.documentNumber,
          patientGender: fullResult.patient.gender,
          patientBirthDate: fullResult.patient.birthDate,
          patientEmail: fullResult.patient.email,
          patientPhonePrefix: fullResult.patient.phonePrefix,
          patientPhoneNumber: fullResult.patient.phoneNumber,
          correctionsCount: correctionsData.length,
          corrections: correctionsData, // Array con todas las correcciones
        },
      );

      // Retornar las correcciones con detalles completos
      const detailedCorrections: CorrectionDetailDto[] = [];
      for (const correction of createdCorrections) {
        const detailed = await this.getCorrectionById(correction.correctedResultId);
        detailedCorrections.push(detailed);
      }

      return detailedCorrections;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      console.error('Error creating batch corrections:', error);
      throw error;
    }
  }

  /**
   * Obtiene todas las correcciones de un resultado (de todas sus predicciones)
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
        relations: ['predictions'],
      });

      if (!result) {
        throw new NotFoundException(`Resultado con ID ${resultId} no encontrado`);
      }

      // ESTANDAR solo puede ver correcciones de sus propios resultados
      if (currentUserRole === UserRole.ESTANDAR && result.userId !== currentUserId) {
        throw new ForbiddenException('No tienes permiso para ver las correcciones de este resultado');
      }

      // Obtener IDs de todas las predicciones del resultado
      const predictionIds = result.predictions.map(p => p.predictionId);

      if (predictionIds.length === 0) {
        return []; // No hay predicciones, no hay correcciones
      }

      // Obtener todas las correcciones de las predicciones de este resultado
      const corrections = await this.correctedResultRepository
        .createQueryBuilder('correction')
        .leftJoinAndSelect('correction.user', 'user')
        .leftJoinAndSelect('correction.prediction', 'prediction')
        .where('correction.predictionId IN (:...predictionIds)', { predictionIds })
        .orderBy('correction.correctedDate', 'DESC')
        .getMany();

      // Mapear a DTO
      return corrections.map(correction => ({
        correctedResultId: correction.correctedResultId,
        predictionId: correction.predictionId,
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
      predictionId: correction.predictionId,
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

  /**
   * Obtiene estadísticas de resultados para el dashboard de análisis
   *
   * Calcula:
   * - Total validados: Resultados con status VERIFIED o CORRECTED
   * - Precisión: % de resultados VERIFIED sin correcciones / Total validados
   * - Tasa corrección: % de resultados CORRECTED (con correcciones) / Total validados
   *
   * Lógica:
   * - Un resultado VERIFIED sin correcciones = clasificado correctamente por el ML
   * - Un resultado CORRECTED = tuvo que ser corregido manualmente
   *
   * @param currentUserId ID del usuario actual (para filtrar si es ESTANDAR)
   * @param currentUserRole Rol del usuario actual
   * @param dateFrom Fecha de inicio opcional (YYYY-MM-DD)
   * @param dateTo Fecha de fin opcional (YYYY-MM-DD)
   * @returns Estadísticas calculadas
   */
  async getStatistics(
    currentUserId?: number,
    currentUserRole?: UserRole,
    dateFrom?: string,
    dateTo?: string,
  ): Promise<ResultStatisticsDto> {
    try {
      // Construir query base para resultados validados (VERIFIED o CORRECTED)
      const queryBuilder = this.resultRepository
        .createQueryBuilder('result')
        .leftJoin('result.predictions', 'prediction')
        .leftJoin('prediction.corrections', 'correction')
        .where('result.status IN (:...statuses)', {
          statuses: [ResultStatus.VERIFIED, ResultStatus.CORRECTED]
        });

      // Aplicar filtro por usuario si es ESTANDAR
      if (currentUserRole === UserRole.ESTANDAR) {
        queryBuilder.andWhere('result.userId = :userId', { userId: currentUserId });
      }

      // Aplicar filtros de fecha si se proporcionan
      // SQL Server usa CONVERT(DATE, ...) para extraer solo la fecha
      if (dateFrom) {
        queryBuilder.andWhere('CONVERT(DATE, result.dateAndHour) >= :dateFrom', { dateFrom });
      }
      if (dateTo) {
        queryBuilder.andWhere('CONVERT(DATE, result.dateAndHour) <= :dateTo', { dateTo });
      }

      // Obtener todos los resultados validados
      const validatedResults = await queryBuilder.getMany();

      // Total de resultados validados
      const totalValidated = validatedResults.length;

      // Contar resultados VERIFIED sin correcciones (clasificados correctamente)
      const verifiedResultIds = validatedResults
        .filter(r => r.status === ResultStatus.VERIFIED)
        .map(r => r.resultId);

      let totalVerifiedWithoutCorrections = 0;
      if (verifiedResultIds.length > 0) {
        // Verificar cuáles de estos VERIFIED realmente NO tienen correcciones
        const verifiedWithCorrections = await this.correctedResultRepository
          .createQueryBuilder('correction')
          .leftJoin('correction.prediction', 'prediction')
          .leftJoin('prediction.result', 'result')
          .where('result.resultId IN (:...resultIds)', { resultIds: verifiedResultIds })
          .select('DISTINCT result.resultId', 'resultId')
          .getRawMany();

        const verifiedWithCorrectionsIds = new Set(
          verifiedWithCorrections.map(r => r.resultId)
        );

        // Los VERIFIED sin correcciones son los que NO aparecen en la consulta anterior
        totalVerifiedWithoutCorrections = verifiedResultIds.filter(
          id => !verifiedWithCorrectionsIds.has(id)
        ).length;
      }

      // Contar resultados CORRECTED (tienen correcciones)
      const totalCorrected = validatedResults.filter(
        r => r.status === ResultStatus.CORRECTED
      ).length;

      // Calcular porcentajes
      const precision = totalValidated > 0
        ? parseFloat(((totalVerifiedWithoutCorrections / totalValidated) * 100).toFixed(1))
        : 0;

      const correctionRate = totalValidated > 0
        ? parseFloat(((totalCorrected / totalValidated) * 100).toFixed(1))
        : 0;

      return {
        totalValidated,
        precision,
        correctionRate,
        totalVerifiedWithoutCorrections,
        totalCorrected,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Crea correcciones para múltiples predicciones recién guardadas
   * Se usa cuando el usuario corrige ANTES de guardar el resultado
   *
   * @param corrections Array de correcciones indexadas (con imageIndex)
   * @param savedPredictions Array de predicciones ya guardadas
   * @param currentUserId ID del usuario que corrige
   * @returns Array de correcciones creadas
   */
  private async createBatchCorrections(
    corrections: Array<{ imageIndex: number; correctedPrediction: PredictionClass; observations?: string }>,
    savedPredictions: Prediction[],
    currentUserId: number,
    resultId?: number,
  ): Promise<{ corrections: CorrectedResult[]; correctionsData: any[] }> {
    const createdCorrections: CorrectedResult[] = [];
    const correctionsData: any[] = [];

    for (const correction of corrections) {
      // Validar que el índice es válido
      if (correction.imageIndex < 0 || correction.imageIndex >= savedPredictions.length) {
        console.warn(`Índice de corrección inválido: ${correction.imageIndex}. Ignorando...`);
        continue;
      }

      const prediction = savedPredictions[correction.imageIndex];

      // Crear la corrección
      const newCorrection = this.correctedResultRepository.create({
        predictionId: prediction.predictionId,
        correctedPrediction: correction.correctedPrediction,
        observations: correction.observations,
        correctedBy: currentUserId,
      });

      const savedCorrection = await this.correctedResultRepository.save(newCorrection);
      createdCorrections.push(savedCorrection);

      // Acumular datos para trazabilidad consolidada
      correctionsData.push({
        predictionId: prediction.predictionId,
        imagePath: prediction.imagePath,
        originalPrediction: prediction.prediction,
        correctedPrediction: savedCorrection.correctedPrediction,
        observations: savedCorrection.observations,
      });
    }

    // Retornar tanto las correcciones como los datos para trazabilidad
    // La trazabilidad se registrará DESPUÉS del resultado en createBatchWithFiles
    return {
      corrections: createdCorrections,
      correctionsData,
    };
  }
}
