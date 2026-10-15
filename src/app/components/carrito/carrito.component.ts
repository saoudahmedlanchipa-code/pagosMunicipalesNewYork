import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SconceptosService } from 'src/app/services/sconceptos.service';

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

  // Datos para el formulario de pago simulado
  datosPago = {
    metodo: 'tarjeta',
    nombreTitular: '',
    numeroTarjeta: '',
    vencimiento: '',
    cvv: ''
  };

  cargandoPago: boolean = false;
  comprobanteActual: Comprobante | null = null;

  constructor(
    private carritoservi: SconceptosService, 
    private router: Router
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

  // Muestra el formulario de pago
  irAPagar(): void {
    if (this.productosCarrito.length === 0) return;
    this.pasoActual = 'pago';
  }

  // Vuelve del formulario de pago a la lista del carrito
  volverAlCarrito(): void {
    this.pasoActual = 'carrito';
  }

  // Procesa la simulación de pago y genera el comprobante
  procesarPago(): void {
    this.cargandoPago = true;

    // Simulación de respuesta bancaria (2 segundos)
    setTimeout(() => {
      this.cargandoPago = false;

      // Se genera la información del voucher / comprobante
      this.comprobanteActual = {
        nroTransaccion: 'TRX-' + Math.floor(100000 + Math.random() * 900000),
        fechaHora: new Date(),
        metodoPago: this.datosPago.metodo === 'tarjeta' ? 'Tarjeta Crédito/Débito' : 'Transferencia Electrónica',
        items: [...this.productosCarrito],
        total: this.totalPagar,
        estado: 'Aprobado'
      };

      // Si tu SconceptosService tiene un método para limpiar el carrito, ejecútalo aquí
      // ej: this.carritoservi.limpiarCarro();
      this.productosCarrito = [];

      // Cambia la pantalla al comprobante
      this.pasoActual = 'comprobante';
    }, 2000);
  }

  // Dispara la ventana nativa de impresión / guardar PDF
  imprimirComprobante(): void {
    window.print();
  }

  // Vuelve al menú principal
  irAMenu(): void {
    this.router.navigateByUrl('/usuario');
  }
}