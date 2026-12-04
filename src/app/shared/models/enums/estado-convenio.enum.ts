/**
 * Ciclo de vida de un convenio de pago en cuotas.
 */
export enum EstadoConvenio {
  VIGENTE = 'VIGENTE',
  CUMPLIDO = 'CUMPLIDO',
  ANULADO = 'ANULADO',
}

/**
 * Nombre legible de cada estado de convenio.
 */
export const ETIQUETAS_ESTADO_CONVENIO: Record<EstadoConvenio, string> = {
  [EstadoConvenio.VIGENTE]: 'Vigente',
  [EstadoConvenio.CUMPLIDO]: 'Cumplido',
  [EstadoConvenio.ANULADO]: 'Anulado',
};
