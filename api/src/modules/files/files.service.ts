/**
 * Servicio de gestión de archivos
 *
 * Responsabilidades (SRP):
 * - Guardar archivos en disco con nombres únicos
 * - Validar tipos de archivo permitidos
 * - Recuperar archivos para servir
 * - Eliminar archivos cuando se borran registros
 * - Gestionar estructura de directorios
 *
 * NO maneja:
 * - Lógica de negocio de Results/Predictions (eso va en ResultsService)
 * - Validación de permisos (eso va en Guards)
 * - Registro de trazabilidad (eso va en TraceabilityService)
 */

import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';
import { v4 as uuidv4 } from 'uuid';
import {
  ALLOWED_FILE_EXTENSIONS,
  ALLOWED_MIME_TYPES,
  PREDICTIONS_UPLOAD_DIR,
  BASE_UPLOAD_DIR,
} from './files.types';

const unlinkAsync = promisify(fs.unlink);
const mkdirAsync = promisify(fs.mkdir);
const accessAsync = promisify(fs.access);
const readdirAsync = promisify(fs.readdir);

@Injectable()
export class FilesService {
  constructor(private configService: ConfigService) {
    // Asegurar que los directorios de upload existan al iniciar el servicio
    this.ensureUploadDirectoriesExist();
  }

  /**
   * Crea los directorios de upload si no existen
   * Se ejecuta automáticamente al iniciar el servicio
   */
  private async ensureUploadDirectoriesExist(): Promise<void> {
    try {
      await mkdirAsync(PREDICTIONS_UPLOAD_DIR, { recursive: true });
      console.log(`Directorio de uploads verificado: ${PREDICTIONS_UPLOAD_DIR}`);
    } catch (error) {
      console.error('Error creando directorios de upload:', error);
    }
  }

  /**
   * Valida que un archivo sea del tipo permitido
   * @param file Archivo a validar
   * @throws BadRequestException si el archivo no es válido
   */
  validateFile(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException('No se proporcionó ningún archivo');
    }

    // Validar tipo MIME
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype as any)) {
      throw new BadRequestException(
        `Tipo de archivo no permitido. Solo se aceptan: ${ALLOWED_MIME_TYPES.join(', ')}`
      );
    }

    // Validar extensión
    const fileExtension = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_FILE_EXTENSIONS.includes(fileExtension as any)) {
      throw new BadRequestException(
        `Extensión de archivo no permitida. Solo se aceptan: ${ALLOWED_FILE_EXTENSIONS.join(', ')}`
      );
    }
  }

  /**
   * Genera un nombre único para el archivo
   * Formato: uuid-timestamp-nombreOriginal.ext
   *
   * Ejemplo: a3d4e5f6-1234567890-imagen_paciente.jpg
   *
   * @param originalName Nombre original del archivo
   * @returns Nombre único generado
   */
  generateUniqueFilename(originalName: string): string {
    const timestamp = Date.now();
    const uuid = uuidv4();
    const extension = path.extname(originalName);
    const baseName = path.basename(originalName, extension);

    // Sanitizar nombre del archivo (eliminar caracteres especiales)
    const sanitizedBaseName = baseName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Eliminar acentos
      .replace(/[^a-zA-Z0-9_-]/g, '_') // Reemplazar caracteres especiales por _
      .substring(0, 50); // Limitar longitud

    return `${uuid}-${timestamp}-${sanitizedBaseName}${extension}`;
  }

  /**
   * Guarda un archivo de predicción en disco
   *
   * @param file Archivo subido por el usuario
   * @returns Nombre del archivo guardado (para almacenar en BD)
   * @throws BadRequestException si el archivo no es válido
   * @throws InternalServerErrorException si falla el guardado
   */
  async savePredictionImage(file: Express.Multer.File): Promise<string> {
    try {
      // Validar archivo
      this.validateFile(file);

      // Generar nombre único
      const filename = this.generateUniqueFilename(file.originalname);
      const filePath = path.join(PREDICTIONS_UPLOAD_DIR, filename);

      // Guardar archivo en disco
      await fs.promises.writeFile(filePath, file.buffer);

      console.log(`Archivo guardado exitosamente: ${filename}`);
      return filename;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      console.error('Error guardando archivo de predicción:', error);
      throw new InternalServerErrorException(
        'Error al guardar el archivo en el servidor'
      );
    }
  }

  /**
   * Guarda múltiples archivos de predicción
   *
   * @param files Array de archivos subidos
   * @returns Array de nombres de archivos guardados
   */
  async savePredictionImages(files: Express.Multer.File[]): Promise<string[]> {
    if (!files || files.length === 0) {
      throw new BadRequestException('No se proporcionaron archivos');
    }

    // Guardar todos los archivos en paralelo
    const savePromises = files.map(file => this.savePredictionImage(file));
    return await Promise.all(savePromises);
  }

  /**
   * Obtiene la ruta completa de un archivo de predicción
   *
   * @param filename Nombre del archivo almacenado en BD
   * @returns Ruta absoluta del archivo
   * @throws NotFoundException si el archivo no existe
   */
  async getPredictionImagePath(filename: string): Promise<string> {
    const filePath = path.join(PREDICTIONS_UPLOAD_DIR, filename);

    try {
      // Verificar que el archivo existe
      await accessAsync(filePath, fs.constants.F_OK);
      return path.resolve(filePath);
    } catch (error) {
      throw new NotFoundException(
        `Imagen de predicción '${filename}' no encontrada`
      );
    }
  }

  /**
   * Elimina un archivo de predicción del disco
   *
   * @param filename Nombre del archivo a eliminar
   * @throws NotFoundException si el archivo no existe
   */
  async deletePredictionImage(filename: string): Promise<void> {
    try {
      const filePath = path.join(PREDICTIONS_UPLOAD_DIR, filename);

      // Verificar que el archivo existe antes de eliminar
      await accessAsync(filePath, fs.constants.F_OK);

      // Eliminar archivo
      await unlinkAsync(filePath);

      console.log(`Archivo eliminado exitosamente: ${filename}`);
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new NotFoundException(
          `Imagen de predicción '${filename}' no encontrada`
        );
      }
      console.error('Error eliminando archivo de predicción:', error);
      throw new InternalServerErrorException(
        'Error al eliminar el archivo del servidor'
      );
    }
  }

  /**
   * Elimina múltiples archivos de predicción
   * Útil cuando se elimina un resultado con múltiples predicciones
   *
   * @param filenames Array de nombres de archivos a eliminar
   */
  async deletePredictionImages(filenames: string[]): Promise<void> {
    if (!filenames || filenames.length === 0) {
      return;
    }

    // Eliminar todos los archivos en paralelo
    // Usar Promise.allSettled para que un error no detenga la eliminación de otros
    const deletePromises = filenames.map(filename =>
      this.deletePredictionImage(filename).catch(error => {
        console.error(`Error eliminando ${filename}:`, error.message);
        return null; // No propagar el error
      })
    );

    await Promise.allSettled(deletePromises);
  }

  /**
   * Verifica si un archivo existe
   *
   * @param filename Nombre del archivo
   * @returns true si existe, false si no
   */
  async fileExists(filename: string): Promise<boolean> {
    try {
      const filePath = path.join(PREDICTIONS_UPLOAD_DIR, filename);
      await accessAsync(filePath, fs.constants.F_OK);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Obtiene información de un archivo
   *
   * @param filename Nombre del archivo
   * @returns Información del archivo (tamaño, fecha de creación, etc.)
   */
  async getFileInfo(filename: string): Promise<{
    filename: string;
    size: number;
    createdAt: Date;
    extension: string;
  }> {
    try {
      const filePath = path.join(PREDICTIONS_UPLOAD_DIR, filename);
      const stats = await fs.promises.stat(filePath);

      return {
        filename,
        size: stats.size,
        createdAt: stats.birthtime,
        extension: path.extname(filename),
      };
    } catch (error) {
      throw new NotFoundException(
        `Imagen de predicción '${filename}' no encontrada`
      );
    }
  }

  /**
   * Obtiene todas las imágenes base de una clase específica
   *
   * @param className Nombre de la clase (Citoplasmatico, Nuclear, Mitotico, Negativo)
   * @returns Array de objetos con información de las imágenes
   */
  async getBaseImagesByClass(className: string): Promise<{ filename: string; url: string }[]> {
    try {
      const classDir = path.join(BASE_UPLOAD_DIR, className);
      
      // Verificar que el directorio existe
      await accessAsync(classDir, fs.constants.F_OK);
      
      // Leer archivos del directorio
      const files = await readdirAsync(classDir);
      
      // Filtrar solo archivos de imagen y devolver con URLs del API
      const imageFiles = files
        .filter(file => {
          const ext = path.extname(file).toLowerCase();
          return ALLOWED_FILE_EXTENSIONS.includes(ext as any);
        })
        .map(file => ({
          filename: file,
          url: `/files/base/${className}/${encodeURIComponent(file)}`
        }));
      
      return imageFiles;
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new NotFoundException(
          `Clase '${className}' no encontrada en imágenes base`
        );
      }
      console.error(`Error obteniendo imágenes base de ${className}:`, error);
      throw new InternalServerErrorException(
        'Error al obtener imágenes base'
      );
    }
  }

  /**
   * Obtiene todas las clases disponibles de imágenes base
   *
   * @returns Array de nombres de clases disponibles
   */
  async getBaseImageClasses(): Promise<string[]> {
    try {
      // Verificar que el directorio base existe
      await accessAsync(BASE_UPLOAD_DIR, fs.constants.F_OK);
      
      // Leer directorios
      const entries = await readdirAsync(BASE_UPLOAD_DIR, { withFileTypes: true });
      
      // Filtrar solo directorios
      const classes = entries
        .filter(entry => entry.isDirectory())
        .map(entry => entry.name);
      
      return classes;
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new NotFoundException('Directorio de imágenes base no encontrado');
      }
      console.error('Error obteniendo clases de imágenes base:', error);
      throw new InternalServerErrorException(
        'Error al obtener clases de imágenes base'
      );
    }
  }

  /**
   * Obtiene la ruta completa de una imagen base específica
   *
   * @param className Nombre de la clase
   * @param filename Nombre del archivo
   * @returns Ruta absoluta del archivo
   * @throws NotFoundException si el archivo no existe
   */
  async getBaseImagePath(className: string, filename: string): Promise<string> {
    const filePath = path.join(BASE_UPLOAD_DIR, className, filename);

    try {
      // Verificar que el archivo existe
      await accessAsync(filePath, fs.constants.F_OK);
      return path.resolve(filePath);
    } catch (error) {
      throw new NotFoundException(
        `Imagen base '${filename}' no encontrada en clase '${className}'`
      );
    }
  }
}
