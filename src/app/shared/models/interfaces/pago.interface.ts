import { EstadoPago } from '../enums/estado-pago.enum';
import { MetodoPago } from '../enums/metodo-pago.enum';
import { ItemCarrito } from './item-carrito.interface';

/**
 * Resultado de un pago (simulado) ya procesado por el PagoService.
 */
export interface Pago {
  nroTransaccion: string;
  usuarioId: string;
  fecha: Date;
  metodoPago: MetodoPago;
  items: ItemCarrito[];
  total: number;
  estado: EstadoPago;
}
