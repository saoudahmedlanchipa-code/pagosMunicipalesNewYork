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

  /**
   * Tarifa con la que se emitió la deuda. Se copia del concepto para que
   * editar una tarifa no cambie las deudas ya emitidas.
   */
  montoBase: number;
  recargoPorcentaje: number;
  descuentoPorcentaje: number;

  /** Convenio al que pertenece (como deuda original o como cuota). */
  convenioId?: number;
  /** true si la deuda es el pie o una cuota generada por un convenio. */
  esCuota?: boolean;
}
