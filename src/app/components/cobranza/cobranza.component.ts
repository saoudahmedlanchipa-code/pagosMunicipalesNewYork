import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { AuthService } from '../../services/auth.service';
import { DeudasService } from '../../services/deudas.service';
import { Deuda, ETIQUETAS_TIPO_CONCEPTO, EstadoPago, TipoConcepto } from '../../shared/models';
import { diasDesde } from '../../shared/utils/fechas';

/** Tramos de atraso usados para priorizar la cobranza. */
type TramoAtraso = 'LEVE' | 'MEDIO' | 'GRAVE';

const ETIQUETAS_TRAMO: Record<TramoAtraso, string> = {
  LEVE: '1 a 30 días',
  MEDIO: '31 a 90 días',
  GRAVE: 'Más de 90 días'
};

/** Una deuda vencida con los datos que necesita la tabla de cobranza. */
interface FilaCobranza {
  deuda: Deuda;
  ciudadano: string;
  correo: string;
  diasAtraso: number;
  tramo: TramoAtraso;
}

interface Moroso {
  usuarioId: string;
  nombre: string;
  cantidad: number;
  total: number;
  mayorAtraso: number;
}

/**
 * Vista del Administrador: deudas vencidas de todos los ciudadanos,
 * con accesos directos para ofrecer un convenio o condonar.
 */
@Component({
  selector: 'app-cobranza',
  templateUrl: './cobranza.component.html',
  styleUrls: ['./cobranza.component.css']
})
export class CobranzaComponent implements OnInit, OnDestroy {

  /** Todas las deudas vencidas, de la más atrasada a la más reciente. */
  vencidas: FilaCobranza[] = [];
  /** Cuotas de convenios que todavía no se pagan. */
  totalEnConvenio: number = 0;

  readonly etiquetaTramo = ETIQUETAS_TRAMO;
  readonly tramos = Object.keys(ETIQUETAS_TRAMO) as TramoAtraso[];
  readonly tipos = Object.values(TipoConcepto) as TipoConcepto[];
  readonly etiquetaTipo = ETIQUETAS_TIPO_CONCEPTO;

  // Filtros (two-way binding)
  textoBusqueda: string = '';
  tipoFiltro: TipoConcepto | '' = '';
  tramoFiltro: TramoAtraso | '' = '';

  private suscripcion?: Subscription;

  constructor(
    private auth: AuthService,
    private deudasService: DeudasService
  ) { }

  ngOnInit(): void {
    const ciudadanos = new Map(this.auth.listarCiudadanos().map(c => [c.id, c]));

    this.suscripcion = this.deudasService.todas$().subscribe(deudas => {
      this.vencidas = deudas
        .filter(d => d.estado === EstadoPago.VENCIDO)
        .map(deuda => {
          const ciudadano = ciudadanos.get(deuda.usuarioId);
          const diasAtraso = diasDesde(deuda.fechaVencimiento);
          return {
            deuda,
            ciudadano: ciudadano?.nombre ?? `Ciudadano ${deuda.usuarioId}`,
            correo: ciudadano?.correo ?? '',
            diasAtraso,
            tramo: this.tramoDe(diasAtraso)
          };
        })
        .sort((a, b) => b.diasAtraso - a.diasAtraso);

      this.totalEnConvenio = deudas
        .filter(d => d.esCuota && (d.estado === EstadoPago.VIGENTE || d.estado === EstadoPago.VENCIDO))
        .reduce((suma, d) => suma + d.precio, 0);
    });
  }

  ngOnDestroy(): void {
    this.suscripcion?.unsubscribe();
  }

  // ---------- Indicadores (toda la cartera, sin filtros) ----------

  get totalVencido(): number {
    return this.vencidas.reduce((suma, f) => suma + f.deuda.precio, 0);
  }

  get cantidadMorosos(): number {
    return new Set(this.vencidas.map(f => f.deuda.usuarioId)).size;
  }

  get recargosAcumulados(): number {
    return this.vencidas.reduce((suma, f) => suma + Math.max(0, f.deuda.precio - f.deuda.montoBase), 0);
  }

  // ---------- Tabla filtrada ----------

  get filas(): FilaCobranza[] {
    const texto = this.textoBusqueda.trim().toLowerCase();
    return this.vencidas.filter(f =>
      (this.tipoFiltro === '' || f.deuda.tipo === this.tipoFiltro) &&
      (this.tramoFiltro === '' || f.tramo === this.tramoFiltro) &&
      (texto === '' ||
        f.ciudadano.toLowerCase().includes(texto) ||
        f.correo.toLowerCase().includes(texto) ||
        f.deuda.nombre.toLowerCase().includes(texto))
    );
  }

  get totalFiltrado(): number {
    return this.filas.reduce((suma, f) => suma + f.deuda.precio, 0);
  }

  get hayFiltros(): boolean {
    return this.textoBusqueda !== '' || this.tipoFiltro !== '' || this.tramoFiltro !== '';
  }

  /** Ciudadanos con deuda vencida, del que más debe al que menos (según los filtros). */
  get morosos(): Moroso[] {
    const porCiudadano = new Map<string, Moroso>();
    this.filas.forEach(f => {
      const actual = porCiudadano.get(f.deuda.usuarioId) ??
        { usuarioId: f.deuda.usuarioId, nombre: f.ciudadano, cantidad: 0, total: 0, mayorAtraso: 0 };
      porCiudadano.set(f.deuda.usuarioId, {
        ...actual,
        cantidad: actual.cantidad + 1,
        total: actual.total + f.deuda.precio,
        mayorAtraso: Math.max(actual.mayorAtraso, f.diasAtraso)
      });
    });
    return [...porCiudadano.values()].sort((a, b) => b.total - a.total);
  }

  limpiarFiltros(): void {
    this.textoBusqueda = '';
    this.tipoFiltro = '';
    this.tramoFiltro = '';
  }

  porId(_indice: number, fila: FilaCobranza): number {
    return fila.deuda.id;
  }

  private tramoDe(dias: number): TramoAtraso {
    if (dias <= 30) {
      return 'LEVE';
    }
    return dias <= 90 ? 'MEDIO' : 'GRAVE';
  }
}
