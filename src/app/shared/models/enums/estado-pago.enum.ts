/**
 * Estados posibles de una deuda o pago dentro del sistema.
 * Se utiliza tanto para el ciclo de vida de una Deuda como de un Pago.
 */
export enum EstadoPago {
  PENDIENTE = 'PENDIENTE',
  VIGENTE = 'VIGENTE',
  VENCIDO = 'VENCIDO',
  EN_CONVENIO = 'EN_CONVENIO',
  PROCESANDO = 'PROCESANDO',
  PAGADO = 'PAGADO',
  RECHAZADO = 'RECHAZADO',
  ANULADO = 'ANULADO',
  CONDONADO = 'CONDONADO',
}

/**
 * Nombre legible de cada estado (el que ve el usuario).
 */
export const ETIQUETAS_ESTADO_PAGO: Record<EstadoPago, string> = {
  [EstadoPago.PENDIENTE]: 'Pendiente',
  [EstadoPago.VIGENTE]: 'Vigente',
  [EstadoPago.VENCIDO]: 'Vencida',
  [EstadoPago.EN_CONVENIO]: 'En convenio',
  [EstadoPago.PROCESANDO]: 'Procesando',
  [EstadoPago.PAGADO]: 'Pagada',
  [EstadoPago.RECHAZADO]: 'Rechazada',
  [EstadoPago.ANULADO]: 'Anulada',
  [EstadoPago.CONDONADO]: 'Condonada',
};
