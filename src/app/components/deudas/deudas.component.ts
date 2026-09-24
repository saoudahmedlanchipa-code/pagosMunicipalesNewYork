import { Component } from '@angular/core';
import { SconceptosService } from 'src/app/services/sconceptos.service';

@Component({
  selector: 'app-deudas',
  templateUrl: './deudas.component.html',
  styleUrls: ['./deudas.component.css']
})
export class DeudasComponent {
  Concepto1 = [
    { id: 1, nombre: 'Multa1', precio: 1200, estado: 'vigente' },
    { id: 2, nombre: 'Multa2', precio: 25, estado: 'vencida' },
    { id: 3, nombre: 'Multa3', precio: 80, estado: 'convenio'}
  ];

  Concepto2 = [
    { id: 1, nombre: 'Multa1', precio: 1200, estado: 'vigente' },
    { id: 2, nombre: 'Multa2', precio: 25, estado: 'vencida' },
    { id: 3, nombre: 'Multa3', precio: 80, estado: 'convenio'}
  ];

  constructor(private carritoservi: SconceptosService) {}

  agregar(producto: any){
    this.carritoservi.agregarCarro(producto);
    alert('recibido');
  }

  


}
