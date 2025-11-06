/**
 * Utilidades de validación de fechas
 * 
 * Este archivo centraliza las validaciones personalizadas de fechas
 * para mantener consistencia en toda la aplicación.
 * 
 * Principios:
 * - DRY: Una sola fuente de verdad para validaciones de fechas
 * - SRP: Cada función tiene una responsabilidad única
 * - Reutilización: Validadores que pueden usarse en múltiples DTOs
 */

import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

/**
 * Validador personalizado para verificar que dateFrom no sea posterior a dateTo
 * 
 * Este validador compara dos propiedades del mismo objeto para asegurar
 * que la fecha inicial no sea mayor que la fecha final.
 */
@ValidatorConstraint({ name: 'isDateBeforeOrEqual', async: false })
export class IsDateBeforeOrEqualConstraint implements ValidatorConstraintInterface {
  validate(dateFrom: string, args: ValidationArguments): boolean {
    if (!dateFrom) {
      // Si dateFrom no existe, no hay nada que validar
      return true;
    }

    const [relatedPropertyName] = args.constraints;
    const dateTo = (args.object as any)[relatedPropertyName];

    if (!dateTo) {
      // Si dateTo no existe, no hay conflicto posible
      return true;
    }

    // Convertir strings a Date para comparación
    const dateFromObj = new Date(dateFrom);
    const dateToObj = new Date(dateTo);

    // Validar que las fechas sean válidas
    if (isNaN(dateFromObj.getTime()) || isNaN(dateToObj.getTime())) {
      return false;
    }

    // dateFrom debe ser menor o igual a dateTo
    return dateFromObj <= dateToObj;
  }

  defaultMessage(args: ValidationArguments): string {
    const [relatedPropertyName] = args.constraints;
    return `La fecha desde no puede ser posterior a la fecha hasta`;
  }
}

/**
 * Decorador personalizado para validar que una fecha sea anterior o igual a otra
 * 
 * @param property - Nombre de la propiedad con la que comparar (dateTo)
 * @param validationOptions - Opciones de validación opcionales
 * 
 * @example
 * class DateRangeDto {
 *   @IsDateBeforeOrEqual('dateTo')
 *   dateFrom?: string;
 *   
 *   dateTo?: string;
 * }
 */
export function IsDateBeforeOrEqual(
  property: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [property],
      validator: IsDateBeforeOrEqualConstraint,
    });
  };
}

/**
 * Valida que una fecha tenga formato YYYY-MM-DD
 * 
 * @param dateString - String de fecha a validar
 * @returns true si el formato es válido, false en caso contrario
 */
export function isValidDateFormat(dateString: string): boolean {
  if (!dateString) return false;
  
  // Patrón para YYYY-MM-DD
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  
  if (!datePattern.test(dateString)) {
    return false;
  }
  
  // Validar que sea una fecha válida
  const date = new Date(dateString);
  return !isNaN(date.getTime());
}
