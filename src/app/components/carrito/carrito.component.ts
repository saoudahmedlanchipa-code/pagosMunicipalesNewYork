import { Component, OnInit } from '@angular/core';
import { SconceptosService } from 'src/app/services/sconceptos.service';

@Component({
  selector: 'app-carrito',
  templateUrl: './carrito.component.html',
  styleUrls: ['./carrito.component.css']
})
export class CarritoComponent implements OnInit{

  productosCarrito: any[] = [];

  constructor(private carritoservi: SconceptosService) {}

  ngOnInit(){

   this.productosCarrito = this.carritoservi.  obtenerCarro();
  }

}
