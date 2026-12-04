import { TipoConcepto } from '../enums/tipo-concepto.enum';

/**
 * Deuda o concepto que el ciudadano agregó al carrito.
 * Tiene la misma forma que los objetos de la vista de Deudas.
 */
export interface ItemCarrito {
  id: number;
  nombre: string;
  precio: number;
  estado: string;
  nameC: string;
  tipo?: TipoConcepto;
}
