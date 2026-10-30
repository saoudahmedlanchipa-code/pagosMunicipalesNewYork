/**
 * Métodos de pago simulados soportados por el portal.
 */
export enum MetodoPago {
  TARJETA_CREDITO = 'TARJETA_CREDITO',
  TARJETA_DEBITO = 'TARJETA_DEBITO',
  TRANSFERENCIA = 'TRANSFERENCIA',
}

/**
 * Texto que se muestra en pantalla para cada método de pago.
 */
export const NOMBRE_METODO_PAGO: Record<MetodoPago, string> = {
  [MetodoPago.TARJETA_CREDITO]: 'Tarjeta de crédito',
  [MetodoPago.TARJETA_DEBITO]: 'Tarjeta de débito',
  [MetodoPago.TRANSFERENCIA]: 'Transferencia bancaria',
};
