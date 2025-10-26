/**
 * Entidad Patient para TypeORM
 * 
 * Representa la tabla 'Patients' en la base de datos
 * 
 * Campos principales:
 * - patientId: Clave primaria autoincremental
 * - fullName: Nombre completo del paciente
 * - documentType: Tipo de documento (CC, TI, CE, PA, RC)
 * - documentNumber: Número de documento
 * - gender: Género del paciente (M, F, OTHER)
 * - birthDate: Fecha de nacimiento
 * - phonePrefix: Prefijo telefónico
 * - phoneNumber: Número de teléfono
 * - email: Correo electrónico (opcional)
 * 
 * Relaciones:
 * - results: Resultados médicos del paciente
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Index,
  OneToMany,
} from 'typeorm';
import { DocumentType, Gender } from './patient.types';

@Entity('Patients')
@Index(['documentType', 'documentNumber'], { unique: true })
export class Patient {
  @PrimaryGeneratedColumn()
  patientId: number;

  @Column({ length: 100 })
  fullName: string;

  @Column({
    type: 'varchar',
    length: 10,
  })
  documentType: DocumentType;

  @Column({ length: 20 })
  documentNumber: string;

  @Column({
    type: 'varchar',
    length: 10,
  })
  gender: Gender;

  @Column({ type: 'date' })
  birthDate: Date;

  @Column({ length: 5, default: '+57' })
  phonePrefix: string;

  @Column({ length: 15 })
  phoneNumber: string;

  @Column({ length: 50, nullable: true })
  email?: string;

  // Relaciones
  @OneToMany('Result', 'patient')
  results: any[];
}
