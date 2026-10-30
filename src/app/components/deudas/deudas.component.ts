
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { SconceptosService } from 'src/app/services/sconceptos.service';

// Atributos de las deudas actuales
interface DeudaListado {
  id: number;
  nombre: string;
  precio: number;
  estado: string;
  nameC: string;
}

@Component({
  selector: 'app-deudas',
  templateUrl: './deudas.component.html',
  styleUrls: ['./deudas.component.css']
})
export class DeudasComponent {

  Concepto1: DeudaListado[] = [
    { id: 1, nombre: 'Multa1', precio: 1200, estado: 'vigente', nameC: 'Concepto1' },
    { id: 2, nombre: 'Multa2', precio: 25, estado: 'vencida', nameC: 'Concepto1' },
    { id: 3, nombre: 'Multa3', precio: 80, estado: 'convenio', nameC: 'Concepto1' }
  ];

  Concepto2: DeudaListado[] = [
    { id: 1, nombre: 'Multa1', precio: 1200, estado: 'vigente', nameC: 'Concepto2' },
    { id: 2, nombre: 'Multa2', precio: 25, estado: 'vencida', nameC: 'Concepto2' },
    { id: 3, nombre: 'Multa3', precio: 80, estado: 'convenio', nameC: 'Concepto2' }
  ];

  // HU-06: deuda que el usuario desea consultar
  deudaSeleccionada: DeudaListado | null = null;

  constructor(
    private carritoservi: SconceptosService,
    private router: Router
  ) {}

  // Funcionalidad existente del carrito
  agregar(producto: any): void {
    this.carritoservi.agregarCarro(producto);
    alert('recibido');
  }

  // Funcionalidad HU-06
  alternarDetalle(deuda: DeudaListado): void {
    if (this.deudaSeleccionada === deuda) {
      this.deudaSeleccionada = null;
    } else {
      this.deudaSeleccionada = deuda;
    }
  }

  cerrarDetalle(): void {
    this.deudaSeleccionada = null;
  }

  irAMenu(): void {
    this.router.navigateByUrl('/usuario');
  }
}
