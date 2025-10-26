/**
 * Transformador de fechas para TypeORM
 * 
 * Soluciona el problema de zona horaria entre SQL Server y TypeORM
 * SQL Server guarda las fechas en hora local, pero TypeORM las lee como UTC
 * 
 * Este transformador asegura que las fechas se lean y escriban correctamente
 * en la zona horaria local de Colombia (America/Bogota)
 */

import { ValueTransformer } from 'typeorm';

export const DateTransformer: ValueTransformer = {
  /**
   * Transforma el valor al guardar en la base de datos
   * @param value - Fecha de JavaScript
   * @returns Fecha ajustada para SQL Server
   */
  to(value: Date | null | undefined): Date | null | undefined {
    return value;
  },

  /**
   * Transforma el valor al leer de la base de datos
   * @param value - Fecha de SQL Server
   * @returns Fecha corregida para JavaScript
   */
  from(value: Date | null | undefined): Date | null | undefined {
    if (!value) return value;
    
    // SQL Server retorna la fecha sin información de zona horaria
    // TypeORM la interpreta como UTC, pero en realidad es hora local
    // Necesitamos ajustarla quitando el offset UTC
    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60000; // offset en milisegundos
    return new Date(date.getTime() - offset);
  },
};
