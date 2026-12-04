/**
 * Tipos de concepto de cobro municipal disponibles en el sistema.
 */
export enum TipoConcepto {
  CONTRIBUCION = 'CONTRIBUCION',
  ASEO = 'ASEO',
  MULTA_TRANSITO = 'MULTA_TRANSITO',
  PATENTE = 'PATENTE',
  PERMISO = 'PERMISO',
  OTRO = 'OTRO',
}
 
/**
 * Nombre legible de cada tipo de concepto (el que ve el usuario).
 */
export const ETIQUETAS_TIPO_CONCEPTO: Record<TipoConcepto, string> = {
  [TipoConcepto.CONTRIBUCION]: 'Contribución',
  [TipoConcepto.ASEO]: 'Aseo',
  [TipoConcepto.MULTA_TRANSITO]: 'Multa de tránsito',
  [TipoConcepto.PATENTE]: 'Patente',
  [TipoConcepto.PERMISO]: 'Permiso',
  [TipoConcepto.OTRO]: 'Otro',
};
