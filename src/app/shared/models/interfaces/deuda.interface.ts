import { EstadoPago } from '../enums/estado-pago.enum';
import { TipoConcepto } from '../enums/tipo-concepto.enum';

/**
 * Deuda que el Administrador le asignó a un ciudadano.
 * Se arma a partir de un Concepto del catálogo.
 * Los campos nombre, precio y nameC se llaman igual que en ItemCarrito
 * para que la deuda se pueda agregar directo al carrito.
 */
export interface Deuda {
  id: number;
  usuarioId: string;
  conceptoId: string;
  tipo: TipoConcepto;
  nombre: string;
  nameC: string;
  precio: number;
  estado: EstadoPago;
  fechaVencimiento: string; // formato AAAA-MM-DD
}
