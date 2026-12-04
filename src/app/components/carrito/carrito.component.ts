import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SconceptosService } from 'src/app/services/sconceptos.service';
import { DeudasService } from 'src/app/services/deudas.service';
import { ETIQUETAS_ESTADO_PAGO, NOMBRE_METODO_PAGO, Pago } from 'src/app/shared/models';

export interface Comprobante {
  nroTransaccion: string;
  fechaHora: Date;
  metodoPago: string;
  items: any[];
  total: number;
  estado: string;
}

@Component({
  selector: 'app-carrito',
  templateUrl: './carrito.component.html',
  styleUrls: ['./carrito.component.css']
})
export class CarritoComponent implements OnInit {

  productosCarrito: any[] = [];
  
  // Control de vista: 'carrito' | 'pago' | 'comprobante'
  pasoActual: 'carrito' | 'pago' | 'comprobante' = 'carrito';

  comprobanteActual: Comprobante | null = null;

  // Aviso que aparece después de quitar una deuda del carrito
  mensajeQuitado: string = '';

  // Nombre legible del estado de cada deuda
  etiquetaEstado: Record<string, string> = ETIQUETAS_ESTADO_PAGO;

  constructor(
    private carritoservi: SconceptosService, 
    private router: Router,
    private deudasService: DeudasService
  ) {}

  ngOnInit(): void {
    this.productosCarrito = this.carritoservi.obtenerCarro();
  }

  // Calcula el total sumando el valor/monto de los productos
  get totalPagar(): number {
    return this.productosCarrito.reduce((sum, prod) => {
      // Ajusta 'monto' o 'valor' según la propiedad real de tus conceptos
      const monto = prod.monto || prod.valor || prod.precio || 0;
      return sum + Number(monto);
    }, 0);
  }

  get subtotalComprobante(): number {
    if (this.comprobanteActual === null) return 0;

    return this.comprobanteActual.items.reduce((suma, item) => {
      return suma + Number(item.monto || item.valor || item.precio || 0);
    }, 0);
  }

  // Quita una deuda del carrito; vuelve a estar disponible en "Mis deudas"
  quitar(id: number): void {
    if (!this.carritoservi.quitarDelCarro(id)) return;

    this.productosCarrito = this.carritoservi.obtenerCarro();
    this.mensajeQuitado = `Se quitó la deuda #${id} del carrito.`;
  }

  // Muestra el formulario de pago
  irAPagar(): void {
    if (this.productosCarrito.length === 0) return;
    this.mensajeQuitado = '';
    this.pasoActual = 'pago';
  }

  // Vuelve del formulario de pago a la lista del carrito
  volverAlCarrito(): void {
    this.pasoActual = 'carrito';
  }

  // HU-13: el componente <app-pago> avisa que el pago fue aprobado
  mostrarComprobante(pago: Pago): void {
    this.comprobanteActual = {
      nroTransaccion: pago.nroTransaccion,
      fechaHora: pago.fecha,
      metodoPago: NOMBRE_METODO_PAGO[pago.metodoPago],
      items: pago.items,
      total: pago.total,
      estado: 'Aprobado'
    };

    // Las deudas pagadas dejan de aparecer en la sección de Deudas
    this.deudasService.marcarPagadas(pago.items.map(item => item.id));

    // El pago ya se hizo: se vacía el carrito en el servicio y en la vista
    this.carritoservi.vaciarCarro();
    this.productosCarrito = [];

    this.pasoActual = 'comprobante';
  }

  // Dispara la ventana nativa de impresión / guardar PDF
  imprimirComprobante(): void {
    window.print();
  }

  // Vuelve al menú principal
  irAMenu(): void {
    this.router.navigateByUrl('/usuario');
  }

  // Clase CSS del badge de estado: vigente, vencido o en-convenio
  claseEstado(estado: string): string {
    return (estado ?? '').toLowerCase().replace('_', '-');
  }

  irADeudas(): void {
    this.router.navigateByUrl('/deudas');
  }
}