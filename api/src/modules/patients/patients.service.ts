/**
 * Servicio principal para gestión de pacientes
 * 
 * Funcionalidades principales:
 * - CRUD completo de pacientes (crear, leer, actualizar, eliminar)
 * - Búsquedas específicas por documento
 * - Validaciones de unicidad para documentType + documentNumber
 * - Paginación de resultados
 * 
 * Métodos de búsqueda:
 * - findAll(): Lista todos los pacientes
 * - findAllPaginated(): Lista paginada de pacientes
 * - findById(): Busca por ID con validación de existencia
 * - findByDocument(): Busca por tipo y número de documento
 * 
 * Métodos CRUD:
 * - create(): Crea un nuevo paciente
 * - update(): Actualiza parcialmente un paciente
 * - remove(): Elimina físicamente un paciente
 */

import { Injectable, Inject, NotFoundException, ConflictException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Patient } from '../../entities/patients/patient.entity';
import { TraceabilityService } from '../traceability/traceability.service';
import { EntityType } from '../../entities/traceabilities/traceability.types';
import { CreatePatientDto } from '../../DTOs/patients/create-patient.dto';
import { UpdatePatientDto } from '../../DTOs/patients/update-patient.dto';
import { PatientListDto } from '../../DTOs/patients/patient-list.dto';
import { PatientDetailDto } from '../../DTOs/patients/patient-detail.dto';
import { PaginatedResponseDto } from '../../DTOs/patients/pagination-query.dto';

@Injectable()
export class PatientsService {
  constructor(
    @Inject('PATIENT_REPOSITORY')
    private patientRepository: Repository<Patient>,
    private traceabilityService: TraceabilityService,
  ) {}

  /**
   * Lista todos los pacientes sin paginación
   */
  async findAll(): Promise<Patient[]> {
    try {
      return await this.patientRepository.find({
        order: {
          patientId: 'DESC',
        },
      });
    } catch (error) {
      console.error('Error fetching all patients:', error);
      throw error;
    }
  }

  /**
   * Lista pacientes de forma paginada
   */
  async findAllPaginated(page: number = 1, limit: number = 10): Promise<PaginatedResponseDto<PatientListDto>> {
    try {
      // Validar y establecer valores por defecto
      const currentPage = Math.max(1, page);
      const itemsPerPage = Math.min(Math.max(1, limit), 100); // Máximo 100 items por página
      const skip = (currentPage - 1) * itemsPerPage;

      // Obtener pacientes paginados y total
      const [patients, total] = await this.patientRepository.findAndCount({
        skip,
        take: itemsPerPage,
        order: {
          patientId: 'DESC', // Ordenar por ID, más recientes primero
        },
      });

      // Mapear a DTO
      const data: PatientListDto[] = patients.map(patient => ({
        patientId: patient.patientId,
        fullName: patient.fullName,
        documentType: patient.documentType,
        documentNumber: patient.documentNumber,
        gender: patient.gender,
        birthDate: patient.birthDate,
        phonePrefix: patient.phonePrefix,
        phoneNumber: patient.phoneNumber,
        email: patient.email,
      }));

      return {
        data,
        total,
        page: currentPage,
        limit: itemsPerPage,
        totalPages: Math.ceil(total / itemsPerPage),
      };
    } catch (error) {
      console.error('Error fetching paginated patients:', error);
      throw error;
    }
  }

  /**
   * Busca un paciente por ID
   */
  async findById(id: number): Promise<Patient> {
    try {
      const patient = await this.patientRepository.findOne({
        where: { patientId: id },
      });
      
      if (!patient) {
        throw new NotFoundException(`Paciente con ID ${id} no encontrado`);
      }
      
      return patient;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error finding patient by ID:', error);
      throw error;
    }
  }

  /**
   * Busca un paciente por ID y retorna el DTO detallado
   */
  async findByIdDetailed(id: number): Promise<PatientDetailDto> {
    try {
      const patient = await this.findById(id);
      
      return {
        patientId: patient.patientId,
        fullName: patient.fullName,
        documentType: patient.documentType,
        documentNumber: patient.documentNumber,
        gender: patient.gender,
        birthDate: patient.birthDate,
        phonePrefix: patient.phonePrefix,
        phoneNumber: patient.phoneNumber,
        email: patient.email,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Busca un paciente por tipo y número de documento
   */
  async findByDocument(documentType: string, documentNumber: string): Promise<Patient | null> {
    try {
      const patient = await this.patientRepository.findOne({
        where: { 
          documentType: documentType as any,
          documentNumber,
        },
      });
      
      return patient;
    } catch (error) {
      console.error('Error finding patient by document:', error);
      throw error;
    }
  }

  /**
   * Busca un paciente por tipo y número de documento y retorna el DTO detallado
   * Lanza NotFoundException si no existe
   */
  async findByDocumentDetailed(documentType: string, documentNumber: string): Promise<PatientDetailDto> {
    try {
      const patient = await this.findByDocument(documentType, documentNumber);
      
      if (!patient) {
        throw new NotFoundException(
          `Paciente con documento ${documentType} ${documentNumber} no encontrado`
        );
      }
      
      return {
        patientId: patient.patientId,
        fullName: patient.fullName,
        documentType: patient.documentType,
        documentNumber: patient.documentNumber,
        gender: patient.gender,
        birthDate: patient.birthDate,
        phonePrefix: patient.phonePrefix,
        phoneNumber: patient.phoneNumber,
        email: patient.email,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error finding patient by document:', error);
      throw error;
    }
  }

  /**
   * Crea un nuevo paciente
   */
  async create(createPatientDto: CreatePatientDto, createdByUserId: number): Promise<PatientDetailDto> {
    try {
      // Validar unicidad de documento
      const existingPatient = await this.findByDocument(
        createPatientDto.documentType,
        createPatientDto.documentNumber,
      );

      if (existingPatient) {
        throw new ConflictException(
          `Ya existe un paciente con el documento ${createPatientDto.documentType} ${createPatientDto.documentNumber}`
        );
      }

      // Crear nuevo paciente
      const newPatient = this.patientRepository.create(createPatientDto);
      const savedPatient = await this.patientRepository.save(newPatient);

      // Registrar trazabilidad con información completa del paciente
      await this.traceabilityService.logCreate(
        EntityType.PATIENT,
        savedPatient.patientId,
        createdByUserId,
        {
          fullName: savedPatient.fullName,
          documentType: savedPatient.documentType,
          documentNumber: savedPatient.documentNumber,
          gender: savedPatient.gender,
          birthDate: savedPatient.birthDate,
          email: savedPatient.email,
          phonePrefix: savedPatient.phonePrefix,
          phoneNumber: savedPatient.phoneNumber,
        },
      );

      return {
        patientId: savedPatient.patientId,
        fullName: savedPatient.fullName,
        documentType: savedPatient.documentType,
        documentNumber: savedPatient.documentNumber,
        gender: savedPatient.gender,
        birthDate: savedPatient.birthDate,
        phonePrefix: savedPatient.phonePrefix,
        phoneNumber: savedPatient.phoneNumber,
        email: savedPatient.email,
      };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      console.error('Error creating patient:', error);
      throw error;
    }
  }

  /**
   * Actualiza parcialmente un paciente
   */
  async update(id: number, updatePatientDto: UpdatePatientDto, updatedByUserId: number): Promise<PatientDetailDto> {
    try {
      // Verificar que el paciente existe
      const patient = await this.findById(id);

      // Guardar solo los valores anteriores de los campos que se van a actualizar
      const previousData: Record<string, any> = {};
      for (const key of Object.keys(updatePatientDto)) {
        // Solo incluir si el campo tiene un valor definido en updatePatientDto
        if (updatePatientDto[key] !== undefined && key in patient) {
          previousData[key] = patient[key];
        }
      }

      // Si se actualiza el documento, validar unicidad
      if (updatePatientDto.documentType || updatePatientDto.documentNumber) {
        const documentType = updatePatientDto.documentType || patient.documentType;
        const documentNumber = updatePatientDto.documentNumber || patient.documentNumber;

        // Solo validar si cambió el documento
        if (documentType !== patient.documentType || documentNumber !== patient.documentNumber) {
          const existingPatient = await this.findByDocument(documentType, documentNumber);
          
          if (existingPatient && existingPatient.patientId !== id) {
            throw new ConflictException(
              `Ya existe otro paciente con el documento ${documentType} ${documentNumber}`
            );
          }
        }
      }

      // Actualizar paciente
      await this.patientRepository.update(id, updatePatientDto);
      
      // Registrar trazabilidad (solo registrará campos que realmente cambiaron)
      await this.traceabilityService.logUpdate(
        EntityType.PATIENT,
        id,
        updatedByUserId,
        previousData,
        updatePatientDto,
      );

      // Obtener y retornar paciente actualizado
      return await this.findByIdDetailed(id);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      console.error('Error updating patient:', error);
      throw error;
    }
  }

  /**
   * Elimina un paciente físicamente
   */
  async remove(id: number, deletedByUserId: number): Promise<void> {
    try {
      // Verificar que el paciente existe
      const patient = await this.findById(id);

      // Guardar datos para trazabilidad antes de eliminar
      const patientData = {
        fullName: patient.fullName,
        documentType: patient.documentType,
        documentNumber: patient.documentNumber,
        email: patient.email,
      };

      // Eliminar paciente
      await this.patientRepository.delete(id);

      // Registrar trazabilidad
      await this.traceabilityService.logDelete(
        EntityType.PATIENT,
        id,
        deletedByUserId,
        patientData,
      );
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error deleting patient:', error);
      throw error;
    }
  }
}
