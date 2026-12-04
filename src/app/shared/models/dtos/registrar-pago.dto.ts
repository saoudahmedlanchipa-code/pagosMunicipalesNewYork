import { MetodoPago } from '../enums/metodo-pago.enum';

/**
 * DTO enviado al confirmar el pago (simulado) de uno
 * o varios ítems seleccionados desde el carrito.
 */
export interface RegistrarPagoDto {
  usuarioId: string;
  deudaIds: string[];
  metodoPago: MetodoPago;
}
