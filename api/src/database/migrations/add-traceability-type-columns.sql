/**
 * Migración Manual: Agregar columnas activityType y entityType a tabla Traceabilities
 * 
 * Problema: La tabla Traceabilities ya existe con datos, pero le faltan estas columnas
 * que ahora son requeridas por el sistema de trazabilidad.
 * 
 * Solución: Agregar las columnas con valores por defecto para los registros existentes.
 * 
 * INSTRUCCIONES DE EJECUCIÓN:
 * 
 * Opción 1: Ejecutar directamente en SQL Server Management Studio
 * - Abrir SQL Server Management Studio
 * - Conectar a la base de datos
 * - Copiar y ejecutar el script SQL de abajo
 * 
 * Opción 2: Ejecutar desde la terminal
 * - Guardar el script SQL en un archivo temporal
 * - Ejecutar con sqlcmd
 * 
 * IMPORTANTE: Hacer backup de la base de datos antes de ejecutar esta migración
 */

-- ============================================================
-- SCRIPT DE MIGRACIÓN SQL
-- ============================================================

USE [INMUNO_AI]; -- Reemplazar con el nombre de tu base de datos
GO

-- Verificar si la columna activityType ya existe
IF NOT EXISTS (
    SELECT * FROM sys.columns 
    WHERE object_id = OBJECT_ID(N'[dbo].[Traceabilities]') 
    AND name = 'activityType'
)
BEGIN
    -- Agregar columna activityType con valor por defecto
    ALTER TABLE [dbo].[Traceabilities]
    ADD [activityType] VARCHAR(50) NOT NULL 
    CONSTRAINT DF_Traceabilities_activityType DEFAULT 'UPDATE';
    
    PRINT 'Columna activityType agregada exitosamente';
END
ELSE
BEGIN
    PRINT 'La columna activityType ya existe';
END
GO

-- Verificar si la columna entityType ya existe
IF NOT EXISTS (
    SELECT * FROM sys.columns 
    WHERE object_id = OBJECT_ID(N'[dbo].[Traceabilities]') 
    AND name = 'entityType'
)
BEGIN
    -- Agregar columna entityType con valor por defecto
    ALTER TABLE [dbo].[Traceabilities]
    ADD [entityType] VARCHAR(20) NOT NULL 
    CONSTRAINT DF_Traceabilities_entityType DEFAULT 'RESULT';
    
    PRINT 'Columna entityType agregada exitosamente';
END
ELSE
BEGIN
    PRINT 'La columna entityType ya existe';
END
GO

-- Opcional: Actualizar registros existentes con valores más apropiados si es posible
-- Si puedes inferir los valores correctos basándote en otros campos, actualiza aquí
-- Ejemplo:
-- UPDATE [dbo].[Traceabilities]
-- SET activityType = 'CREATE'
-- WHERE fieldChanged IS NULL AND previousValue IS NULL AND newValue IS NOT NULL;

PRINT 'Migración completada exitosamente';
GO
