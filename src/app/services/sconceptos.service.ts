import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SconceptosService {

  private productosCarrito: any[] = [];

  constructor() { }

  agregarCarro(producto: any){
    this.productosCarrito.push(producto);
    console.log('se agrgo', producto);
  }

  obtenerCarro(){
    return this.productosCarrito;
  }

  // HU-13: después de un pago aprobado el carrito queda vacío
  vaciarCarro(): void {
    this.productosCarrito = [];
  }

}
