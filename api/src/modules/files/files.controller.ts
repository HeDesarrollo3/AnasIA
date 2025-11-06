/**
 * Controlador de archivos
 *
 * Responsabilidades:
 * - Servir archivos de imágenes de predicción de forma segura
 * - Eliminar archivos (solo administradores)
 * - Proteger acceso con autenticación JWT
 *
 * Seguridad:
 * - Requiere autenticación JWT para acceder a imágenes
 * - Solo usuarios con rol ADMIN o ESTANDAR pueden ver imágenes
 * - Solo usuarios ADMIN pueden eliminar archivos
 */

import {
  Controller,
  Get,
  Delete,
  Param,
  Res,
  UseGuards,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import type { Response } from 'express';
import { PassportJwtAuthGuard } from '../auth/guards/passport-jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../entities/users/usuario.types';
import { FilesService } from './files.service';
import { FILES_ROUTES } from './files.routes';

@Controller(FILES_ROUTES.BASE)
@UseGuards(PassportJwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.ESTANDAR)
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  /**
   * Permite obtener una imagen de predicción
   *
   * GET /api/v1/files/predictions/:filename
   *
   * Seguridad:
   * - Requiere autenticación JWT
   * - Solo usuarios ADMIN y ESTANDAR
   *
   * @param filename Nombre del archivo a servir
   * @param res Response de Express para enviar el archivo
   * @returns Archivo de imagen
   *
   * Ejemplo:
   * GET /api/v1/files/predictions/uuid-123456-imagen.jpg
   */
  @Get(FILES_ROUTES.GET_PREDICTION_IMAGE)
  async servePredictionImage(
    @Param('filename') filename: string,
    @Res() res: Response,
  ): Promise<void> {
    try {
      // Obtener ruta completa del archivo
      const filePath = await this.filesService.getPredictionImagePath(filename);

      // Servir archivo con headers apropiados
      res.sendFile(filePath, {
        headers: {
          'Content-Type': this.getMimeType(filename),
          'Cache-Control': 'private, max-age=3600', // Cache de 1 hora
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        res.status(HttpStatus.NOT_FOUND).json({
          statusCode: HttpStatus.NOT_FOUND,
          message: error.message,
          error: 'Not Found',
        });
      } else {
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Error al servir el archivo',
          error: 'Internal Server Error',
        });
      }
    }
  }

  /**
   * Elimina una imagen de predicción
   *
   * DELETE /api/v1/files/predictions/:filename
   *
   * Seguridad:
   * - Requiere autenticación JWT
   * - Solo usuarios ADMIN
   *
   * IMPORTANTE: Este endpoint debe usarse con precaución.
   * Solo elimina el archivo físico, NO elimina el registro de la BD.
   * Normalmente la eliminación se maneja en cascade desde ResultsService.
   *
   * @param filename Nombre del archivo a eliminar
   * @returns Mensaje de confirmación
   */
  @Delete(FILES_ROUTES.DELETE_PREDICTION_IMAGE)
  @Roles(UserRole.ADMIN) // Solo administradores pueden eliminar archivos directamente
  async deletePredictionImage(
    @Param('filename') filename: string,
  ): Promise<{ mensaje: string }> {
    await this.filesService.deletePredictionImage(filename);
    return {
      mensaje: `Imagen ${filename} eliminada exitosamente`,
    };
  }

  /**
   * Obtiene todas las clases disponibles de imágenes base
   *
   * GET /api/v1/files/base/classes
   *
   * Seguridad:
   * - Requiere autenticación JWT
   * - Solo usuarios ADMIN y ESTANDAR
   *
   * @returns Array de nombres de clases
   *
   * Ejemplo:
   * GET /api/v1/files/base/classes
   * Retorna: ["Citoplasmatico", "Nuclear", "Mitotico", "Negativo"]
   */
  @Get(FILES_ROUTES.GET_BASE_CLASSES)
  async getBaseImageClasses(): Promise<string[]> {
    return await this.filesService.getBaseImageClasses();
  }

  /**
   * Obtiene las imágenes base de una clase específica
   *
   * GET /api/v1/files/base/:className
   *
   * Seguridad:
   * - Requiere autenticación JWT
   * - Solo usuarios ADMIN y ESTANDAR
   *
   * @param className Nombre de la clase (Citoplasmatico, Nuclear, Mitotico, Negativo)
   * @returns Array de objetos con filename y url
   *
   * Ejemplo:
   * GET /api/v1/files/base/Nuclear
   * Retorna: [
   *   { filename: "AC-1 Nuclear Homogeneo.jpg", url: "/files/base/Nuclear/AC-1%20Nuclear%20Homogeneo.jpg" }
   * ]
   */
  @Get(FILES_ROUTES.GET_BASE_IMAGES)
  async getBaseImagesByClass(
    @Param('className') className: string,
  ): Promise<{ filename: string; url: string }[]> {
    return await this.filesService.getBaseImagesByClass(className);
  }

  /**
   * Sirve una imagen base específica
   *
   * GET /api/v1/files/base/:className/:filename
   *
   * Seguridad:
   * - Requiere autenticación JWT
   * - Solo usuarios ADMIN y ESTANDAR
   *
   * @param className Nombre de la clase
   * @param filename Nombre del archivo
   * @param res Response de Express para enviar el archivo
   * @returns Archivo de imagen
   *
   * Ejemplo:
   * GET /api/v1/files/base/Nuclear/AC-1%20Nuclear%20Homogeneo.jpg
   */
  @Get(FILES_ROUTES.GET_BASE_IMAGE)
  async serveBaseImage(
    @Param('className') className: string,
    @Param('filename') filename: string,
    @Res() res: Response,
  ): Promise<void> {
    try {
      // Obtener ruta completa del archivo
      const filePath = await this.filesService.getBaseImagePath(className, filename);

      // Servir archivo con headers apropiados
      res.sendFile(filePath, {
        headers: {
          'Content-Type': this.getMimeType(filename),
          'Cache-Control': 'public, max-age=86400', // Cache de 24 horas (imágenes base no cambian)
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        res.status(HttpStatus.NOT_FOUND).json({
          statusCode: HttpStatus.NOT_FOUND,
          message: error.message,
          error: 'Not Found',
        });
      } else {
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Error al servir el archivo',
          error: 'Internal Server Error',
        });
      }
    }
  }

  /**
   * Determina el tipo MIME basado en la extensión del archivo
   * @param filename Nombre del archivo
   * @returns Tipo MIME
   */
  private getMimeType(filename: string): string {
    const extension = filename.split('.').pop()?.toLowerCase();

    const mimeTypes: { [key: string]: string } = {
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'bmp': 'image/bmp',
      'tiff': 'image/tiff',
    };

    return mimeTypes[extension || ''] || 'application/octet-stream';
  }
}
