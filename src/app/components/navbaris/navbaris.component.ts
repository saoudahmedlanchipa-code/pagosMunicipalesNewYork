import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbaris',
  templateUrl: './navbaris.component.html',
  styleUrls: ['./navbaris.component.css']
})
export class NavbarisComponent {
  constructor(private router: Router){}

  
  irAlCarrito() {
    this.router.navigateByUrl('/carrito');
  }

  irAComprar() {
    this.router.navigateByUrl('/deudas');
  }

  irAPerfil() {
    this.router.navigateByUrl('/perfil');
  }

  irAMenu() {
    this.router.navigateByUrl('/usuario');
  }




}


