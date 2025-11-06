/**
 * DTO para estadísticas de resultados
 *
 * Contiene métricas calculadas para el dashboard de análisis
 */

export class ResultStatisticsDto {
  /**
   * Total de resultados validados (VERIFIED o CORRECTED)
   */
  totalValidated: number;

  /**
   * Precisión: Porcentaje de resultados sin correcciones y que están VERIFIED
   * (Resultados VERIFIED sin correcciones / Total validados) * 100
   */
  precision: number;

  /**
   * Tasa de corrección: Porcentaje de resultados con correcciones y que están CORRECTED
   * (Resultados CORRECTED / Total validados) * 100
   */
  correctionRate: number;

  /**
   * Total de resultados VERIFIED sin correcciones
   */
  totalVerifiedWithoutCorrections: number;

  /**
   * Total de resultados CORRECTED (tienen correcciones)
   */
  totalCorrected: number;
}
