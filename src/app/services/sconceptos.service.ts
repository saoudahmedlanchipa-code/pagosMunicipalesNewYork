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
    // Inmutabilidad: se crea una lista nueva en vez de usar push
    this.productosCarrito = [...this.productosCarrito, producto];
    return true;
  }

  /** Indica si la deuda (comparada por id) ya fue agregada al carrito. */
  estaEnCarro(producto: any): boolean {
    return this.productosCarrito.some(p => p.id === producto.id);
  }

  /** Devuelve una copia para que ningún componente modifique el carrito por fuera del servicio. */
  obtenerCarro(): any[] {
    return [...this.productosCarrito];
  }

  /** Quita una deuda del carrito por su id. Devuelve false si no estaba en el carrito. */
  quitarDelCarro(id: number): boolean {
    const cantidadAntes = this.productosCarrito.length;
    this.productosCarrito = this.productosCarrito.filter(p => p.id !== id);
    return this.productosCarrito.length < cantidadAntes;
  }

  // HU-13: después de un pago aprobado el carrito queda vacío
  vaciarCarro(): void {
    this.productosCarrito = [];
  }

}