import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-usuario-view',
  templateUrl: './usuario-view.component.html',
  styleUrls: ['./usuario-view.component.css']
})
export class UsuarioViewComponent {
  cantidadCarrito: number = 2;

  constructor(private router: Router) { }

  irADeudas(): void {
    this.router.navigate(['/deudas']);
  }

  irAComprar(): void {
    this.router.navigate(['/comprar']);
  }
}