/**
 * Qué parte de una deuda perdona la Municipalidad.
 */
export enum TipoCondonacion {
  TOTAL = 'TOTAL',
  RECARGO = 'RECARGO',
}

/**
 * Texto que ve el Administrador para cada tipo de condonación.
 */
export const ETIQUETAS_TIPO_CONDONACION: Record<TipoCondonacion, string> = {
  [TipoCondonacion.TOTAL]: 'Deuda completa',
  [TipoCondonacion.RECARGO]: 'Solo el recargo por mora',
};
