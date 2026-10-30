
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { SconceptosService } from '../../services/sconceptos.service';
import { TipoConcepto, ETIQUETAS_TIPO_CONCEPTO } from '../../shared/models/enums/tipo-concepto.enum';
 
// Atributos de las deudas actuales
interface DeudaListado {
  id: number;
  nombre: string;
  precio: number;
  estado: string;
  tipo: TipoConcepto;   // tipo de concepto (se usa para filtrar)
  nameC: string;        // nombre legible del concepto (lo usa también el carrito)
}
 
// Opción de un <select> de la barra de búsqueda
interface OpcionFiltro {
  valor: string;
  etiqueta: string;
}
 
// Grupo de deudas que se muestra bajo un mismo tipo de concepto
interface GrupoConcepto {
  valor: string;
  etiqueta: string;
  deudas: DeudaListado[];
}
 
@Component({
  selector: 'app-deudas',
  templateUrl: './deudas.component.html',
  styleUrls: ['./deudas.component.css']
})
export class DeudasComponent {
 
  deudas: DeudaListado[] = [
    { id: 1, nombre: 'Multa por exceso de velocidad', precio: 1200, estado: 'vigente', tipo: TipoConcepto.MULTA_TRANSITO, nameC: ETIQUETAS_TIPO_CONCEPTO[TipoConcepto.MULTA_TRANSITO] },
    { id: 2, nombre: 'Multa por estacionamiento indebido', precio: 25, estado: 'vencida', tipo: TipoConcepto.MULTA_TRANSITO, nameC: ETIQUETAS_TIPO_CONCEPTO[TipoConcepto.MULTA_TRANSITO] },
    { id: 3, nombre: 'Contribución de bienes raíces', precio: 800, estado: 'convenio', tipo: TipoConcepto.CONTRIBUCION, nameC: ETIQUETAS_TIPO_CONCEPTO[TipoConcepto.CONTRIBUCION] },
    { id: 4, nombre: 'Derecho de aseo domiciliario', precio: 45, estado: 'vigente', tipo: TipoConcepto.ASEO, nameC: ETIQUETAS_TIPO_CONCEPTO[TipoConcepto.ASEO] },
    { id: 5, nombre: 'Patente comercial', precio: 300, estado: 'vencida', tipo: TipoConcepto.PATENTE, nameC: ETIQUETAS_TIPO_CONCEPTO[TipoConcepto.PATENTE] },
    { id: 6, nombre: 'Permiso de edificación', precio: 150, estado: 'convenio', tipo: TipoConcepto.PERMISO, nameC: ETIQUETAS_TIPO_CONCEPTO[TipoConcepto.PERMISO] }
  ];
 
  // ----- Barra de búsqueda -----
  // Tipos de concepto: salen directamente del enum TipoConcepto
  // (shared/models/enums/tipo-concepto.enum.ts)
  conceptos: OpcionFiltro[] = (Object.values(TipoConcepto) as TipoConcepto[])
    .map(tipo => ({ valor: tipo, etiqueta: ETIQUETAS_TIPO_CONCEPTO[tipo] }));
 
  // Solo los estados en que la deuda todavía se puede pagar
  readonly estados: OpcionFiltro[] = [
    { valor: 'vigente', etiqueta: 'Vigente' },
    { valor: 'vencida', etiqueta: 'Vencida' },
    { valor: 'convenio', etiqueta: 'En convenio' }
  ];
 
  textoBusqueda: string = '';
  conceptoSeleccionado: string = '';
  estadoSeleccionado: string = '';
 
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
 
  // Funcionalidad barra de búsqueda
  filtrar(): DeudaListado[] {
    const texto = this.textoBusqueda.trim().toLowerCase();
    return this.deudas.filter(deuda =>
      (this.conceptoSeleccionado === '' || deuda.tipo === this.conceptoSeleccionado) &&
      (this.estadoSeleccionado === '' || deuda.estado === this.estadoSeleccionado) &&
      (texto === '' ||
        deuda.nombre.toLowerCase().includes(texto) ||
        deuda.nameC.toLowerCase().includes(texto))
    );
  }
 
  // Deudas filtradas, agrupadas bajo su tipo de concepto
  get grupos(): GrupoConcepto[] {
    const filtradas = this.filtrar();
    return this.conceptos
      .map(c => ({
        valor: c.valor,
        etiqueta: c.etiqueta,
        deudas: filtradas.filter(deuda => deuda.tipo === c.valor)
      }))
      .filter(grupo => grupo.deudas.length > 0);
  }
 
  get totalResultados(): number {
    return this.filtrar().length;
  }
 
  trackByGrupo(_indice: number, grupo: GrupoConcepto): string {
    return grupo.valor;
  }
 
  limpiarFiltros(): void {
    this.textoBusqueda = '';
    this.conceptoSeleccionado = '';
    this.estadoSeleccionado = '';
    this.cerrarDetalle();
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
