/**
 * Módulo de gestión de archivos
 *
 * Responsabilidades:
 * - Gestión de archivos de imágenes de predicción
 * - Servir archivos de forma segura con autenticación
 * - Eliminar archivos cuando se borran registros
 *
 * Exporta:
 * - FilesService: Para uso en otros módulos (ej: ResultsModule)
 */

import { Module } from '@nestjs/common';
import { FilesService } from './files.service';
import { FilesController } from './files.controller';

@Module({
  imports: [],
  controllers: [FilesController],
  providers: [FilesService],
  exports: [FilesService], // Permite usar FilesService en otros módulos
})
export class FilesModule {}
