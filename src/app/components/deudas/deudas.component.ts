
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { SconceptosService } from '../../services/sconceptos.service';
import { AuthService } from '../../services/auth.service';
import { DeudasService } from '../../services/deudas.service';
import { TipoConcepto, ETIQUETAS_TIPO_CONCEPTO } from '../../shared/models/enums/tipo-concepto.enum';
import { EstadoPago, ETIQUETAS_ESTADO_PAGO } from '../../shared/models/enums/estado-pago.enum';
import { Deuda } from '../../shared/models/interfaces/deuda.interface';
 
// Las deudas ahora vienen del DeudasService (las asigna el Administrador)
type DeudaListado = Deuda;
 
// Opción de un <select> de la barra de búsqueda
interface OpcionFiltro {
  valor: string;
  etiqueta: string;
}
 
@Component({
  selector: 'app-deudas',
  templateUrl: './deudas.component.html',
  styleUrls: ['./deudas.component.css']
})
export class DeudasComponent implements OnInit, OnDestroy {
 
  // Deudas del ciudadano que inició sesión (las carga ngOnInit)
  deudas: DeudaListado[] = [];
 
  // Para mostrar el estado con su nombre legible ("Vencida", "En convenio"...)
  etiquetaEstado = ETIQUETAS_ESTADO_PAGO;

  // Una deuda en convenio se paga a través de sus cuotas, no directamente
  readonly enConvenio = EstadoPago.EN_CONVENIO;

  private suscripcion?: Subscription;
 
  // ----- Barra de búsqueda -----
  // Tipos de concepto: salen directamente del enum TipoConcepto
  // (shared/models/enums/tipo-concepto.enum.ts)
  conceptos: OpcionFiltro[] = (Object.values(TipoConcepto) as TipoConcepto[])
    .map(tipo => ({ valor: tipo, etiqueta: ETIQUETAS_TIPO_CONCEPTO[tipo] }));
 
  // Solo los estados en que la deuda todavía se puede pagar
  readonly estados: OpcionFiltro[] = [EstadoPago.VIGENTE, EstadoPago.VENCIDO, EstadoPago.EN_CONVENIO]
    .map(estado => ({ valor: estado, etiqueta: ETIQUETAS_ESTADO_PAGO[estado] }));
 
  textoBusqueda: string = '';
  conceptoSeleccionado: string = '';
  estadoSeleccionado: string = '';
 
  // HU-06: deuda que el usuario desea consultar
  deudaSeleccionada: DeudaListado | null = null;
 
  constructor(
    private carritoservi: SconceptosService,
    private router: Router,
    private auth: AuthService,
    private deudasService: DeudasService
  ) {}
 
  ngOnInit(): void {
    const usuarioId = this.auth.getUsuarioActual()?.id ?? '';
    // Solo se muestran las deudas que todavía se pueden pagar
    this.suscripcion = this.deudasService.deudasDeUsuario$(usuarioId).subscribe(deudas => {
      this.deudas = deudas.filter(d =>
        d.estado !== EstadoPago.PAGADO && d.estado !== EstadoPago.ANULADO && d.estado !== EstadoPago.CONDONADO
      );
    });
  }
 
  ngOnDestroy(): void {
    this.suscripcion?.unsubscribe();
  }
 
  // Funcionalidad existente del carrito
  agregar(producto: any): void {
    this.carritoservi.agregarCarro(producto);
  }

  // Cada deuda se puede agregar una sola vez
  estaEnCarrito(deuda: DeudaListado): boolean {
    return this.carritoservi.estaEnCarro(deuda);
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
 
  // Deudas filtradas que se muestran en la tabla
  get resultados(): DeudaListado[] {
    return this.filtrar();
  }

  get totalResultados(): number {
    return this.resultados.length;
  }

  trackByDeuda(_indice: number, deuda: DeudaListado): number {
    return deuda.id;
  }

  // Clase CSS del badge de estado: vigente, vencido o en-convenio
  claseEstado(estado: EstadoPago): string {
    return estado.toLowerCase().replace('_', '-');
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
