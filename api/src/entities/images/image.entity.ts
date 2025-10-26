/**
 * Entidad Image para TypeORM
 * 
 * Representa la tabla 'Images' en la base de datos
 * 
 * Campos principales:
 * - imageId: Clave primaria autoincremental
 * - filePath: Ruta del archivo de imagen
 * - uploadedAt: Fecha y hora de carga
 * - resultId: ID del resultado asociado
 * 
 * Relaciones:
 * - result: Resultado al que pertenece la imagen
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

@Entity('Images')
export class Image {
  @PrimaryGeneratedColumn()
  imageId: number;

  @Column({ length: 500 })
  filePath: string;

  @Column()
  resultId: number;

  // Relaciones
  @ManyToOne('Result', 'images', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'resultId' })
  result: any;
}
