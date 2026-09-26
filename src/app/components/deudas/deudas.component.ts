import { Component } from '@angular/core';
import { Route, Router } from '@angular/router';
import { SconceptosService } from 'src/app/services/sconceptos.service';

@Component({
  selector: 'app-deudas',
  templateUrl: './deudas.component.html',
  styleUrls: ['./deudas.component.css']

  
})
export class DeudasComponent {
  Concepto1 = [
    { id: 1, nombre: 'Multa1', precio: 1200, estado: 'vigente', nameC:'Concepto1' },
    { id: 2, nombre: 'Multa2', precio: 25, estado: 'vencida', nameC:'Concepto1' },
    { id: 3, nombre: 'Multa3', precio: 80, estado: 'convenio', nameC:'Concepto1'}
  ];

  Concepto2 = [
    { id: 1, nombre: 'Multa1', precio: 1200, estado: 'vigente', nameC:'Concepto2' },
    { id: 2, nombre: 'Multa2', precio: 25, estado: 'vencida', nameC:'Concepto2' },
    { id: 3, nombre: 'Multa3', precio: 80, estado: 'convenio', nameC:'Concepto2'}
  ];

  constructor(private carritoservi: SconceptosService, private router:Router) {}

  agregar(producto: any){
    this.carritoservi.agregarCarro(producto);
    alert('recibido');
  }

  irAMenu() {
    this.router.navigateByUrl('/usuario');
  }

  


}
