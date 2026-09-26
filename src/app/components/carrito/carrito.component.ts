import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SconceptosService } from 'src/app/services/sconceptos.service';

@Component({
  selector: 'app-carrito',
  templateUrl: './carrito.component.html',
  styleUrls: ['./carrito.component.css']
})
export class CarritoComponent implements OnInit{

  productosCarrito: any[] = [];

  constructor(private carritoservi: SconceptosService, private router: Router) {}

  ngOnInit(){
    this.productosCarrito = this.carritoservi.obtenerCarro();
  }

  irAPagar() {
    this.router.navigateByUrl('/portal');
  }

  irAMenu() {
    this.router.navigateByUrl('/usuario');
  }


}
