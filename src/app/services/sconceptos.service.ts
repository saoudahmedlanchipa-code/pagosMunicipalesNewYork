import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SconceptosService {

  private productosCarrito: any[] = [];

  constructor() { }

  /** Agrega la deuda solo si no está ya en el carrito. Devuelve false si estaba repetida. */
  agregarCarro(producto: any): boolean {
    if (this.estaEnCarro(producto)) {
      return false;
    }
    this.productosCarrito.push(producto);
    return true;
  }

  /** Indica si la deuda (comparada por id) ya fue agregada al carrito. */
  estaEnCarro(producto: any): boolean {
    return this.productosCarrito.some(p => p.id === producto.id);
  }

  obtenerCarro(){
    return this.productosCarrito;
  }

  // HU-13: después de un pago aprobado el carrito queda vacío
  vaciarCarro(): void {
    this.productosCarrito = [];
  }

}
