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
}
