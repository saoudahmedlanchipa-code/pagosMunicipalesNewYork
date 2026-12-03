import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { AuthService } from '../../services/auth.service';
import { PagoService } from '../../services/pago.service';
import { NOMBRE_METODO_PAGO, Pago } from '../../shared/models';

// Una deuda pagada, junto con los datos del pago que la canceló
interface DeudaPagada {
  nroTransaccion: string;
  fecha: Date;
  metodoPago: string;
  nombre: string;
  nameC: string;
  monto: number;
}

@Component({
  selector: 'app-historial-deudas',
  templateUrl: './historial-deudas.component.html',
  styleUrls: ['./historial-deudas.component.css']
})
export class HistorialDeudasComponent implements OnInit, OnDestroy {

  // Todas las deudas que el ciudadano ya pagó (la más reciente primero)
  historial: DeudaPagada[] = [];

  // Conceptos que aparecen en el historial (para el filtro)
  conceptos: string[] = [];

  conceptoSeleccionado: string = '';

  private suscripcion?: Subscription;

  constructor(
    private pagoService: PagoService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const usuarioId = this.auth.getUsuarioActual()?.id ?? '';
    this.suscripcion = this.pagoService.pagosDeUsuario$(usuarioId).subscribe(pagos => {
      this.historial = this.aplanar(pagos);
      this.conceptos = Array.from(new Set(this.historial.map(deuda => deuda.nameC))).sort();
    });
  }

  ngOnDestroy(): void {
    this.suscripcion?.unsubscribe();
  }

  // Un pago puede incluir varias deudas: se muestra una fila por cada deuda
  private aplanar(pagos: Pago[]): DeudaPagada[] {
    return pagos
      .flatMap(pago => pago.items.map(item => ({
        nroTransaccion: pago.nroTransaccion,
        fecha: pago.fecha,
        metodoPago: NOMBRE_METODO_PAGO[pago.metodoPago],
        nombre: item.nombre,
        nameC: item.nameC,
        monto: item.precio
      })))
      .sort((a, b) => b.fecha.getTime() - a.fecha.getTime());
  }

  // Filtro por concepto
  get resultados(): DeudaPagada[] {
    return this.historial.filter(deuda =>
      this.conceptoSeleccionado === '' || deuda.nameC === this.conceptoSeleccionado
    );
  }

  irADeudas(): void {
    this.router.navigateByUrl('/deudas');
  }

  irAMenu(): void {
    this.router.navigateByUrl('/usuario');
  }
}