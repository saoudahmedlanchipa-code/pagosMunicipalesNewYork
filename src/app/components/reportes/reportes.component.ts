import { Component } from '@angular/core';
import { PagoService } from '../../services/pago.service';
import { EstadoPago, ETIQUETAS_TIPO_CONCEPTO, TipoConcepto } from '../../shared/models';
import { calcularReporte, FiltrosReporte } from './recaudacion';

@Component({
  selector: 'app-reportes',
  templateUrl: './reportes.component.html',
  styleUrls: ['./reportes.component.css']
})
export class ReportesComponent {
  readonly tipos = Object.values(TipoConcepto);
  readonly etiquetas = ETIQUETAS_TIPO_CONCEPTO;
  filtros: FiltrosReporte = { desde: '', hasta: '', tipo: '' };
  reporte = calcularReporte([], this.filtros);
  hayPagos = false;

  constructor(private pagos: PagoService) {
    this.actualizar();
  }

  get rangoInvalido(): boolean {
    return !!this.filtros.hasta && this.filtros.desde > this.filtros.hasta;
  }

  actualizar(): void {
    const pagos = this.pagos.obtenerPagos();
    this.hayPagos = pagos.some(pago => pago.estado === EstadoPago.PAGADO);
    this.reporte = calcularReporte(pagos, this.filtros);
  }

  limpiar(): void {
    this.filtros = { desde: '', hasta: '', tipo: '' };
    this.actualizar();
  }
}
