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




}
