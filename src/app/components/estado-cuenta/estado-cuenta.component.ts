import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription, combineLatest, distinctUntilChanged, map, of, switchMap } from 'rxjs';

import { AuthService } from '../../services/auth.service';
import { ConveniosService } from '../../services/convenios.service';
import { DeudasService } from '../../services/deudas.service';
import { PagoService } from '../../services/pago.service';
import {
  Condonacion,
  Convenio,
  Deuda,
  ETIQUETAS_ESTADO_CONVENIO,
  ETIQUETAS_ESTADO_PAGO,
  ETIQUETAS_TIPO_CONDONACION,
  EstadoConvenio,
  EstadoPago,
  NOMBRE_METODO_PAGO,
  Pago
} from '../../shared/models';
import { Usuario2 } from '../../shared/models/interfaces/usuario2';
import { diasDesde } from '../../shared/utils/fechas';

/** Situación de la cuenta de un ciudadano, de peor a mejor. */
type Situacion = 'MOROSO' | 'POR_VENCER' | 'AL_DIA';

const ETIQUETAS_SITUACION: Record<Situacion, string> = {
  MOROSO: 'Con deuda vencida',
  POR_VENCER: 'Con deuda por vencer',
  AL_DIA: 'Al día'
};

/** Cada situación usa el color de un estado del Design System (clases .estado--X de admin.css). */
const COLOR_SITUACION: Record<Situacion, EstadoPago> = {
  MOROSO: EstadoPago.VENCIDO,
  POR_VENCER: EstadoPago.VIGENTE,
  AL_DIA: EstadoPago.PAGADO
};

type FiltroDeudas = 'POR_PAGAR' | 'PAGADAS' | 'EN_CONVENIO' | 'CONDONADAS' | 'TODAS';

interface OpcionFiltro {
  valor: FiltroDeudas;
  etiqueta: string;
  /** Texto del pie de la tabla. */
  total: string;
  /** null = todos los estados. */
  estados: EstadoPago[] | null;
}

const FILTROS_DEUDAS: OpcionFiltro[] = [
  { valor: 'POR_PAGAR', etiqueta: 'Por pagar', total: 'Total por pagar', estados: [EstadoPago.VIGENTE, EstadoPago.VENCIDO] },
  { valor: 'PAGADAS', etiqueta: 'Pagadas', total: 'Total pagado', estados: [EstadoPago.PAGADO] },
  { valor: 'EN_CONVENIO', etiqueta: 'En convenio', total: 'Total repactado', estados: [EstadoPago.EN_CONVENIO] },
  { valor: 'CONDONADAS', etiqueta: 'Condonadas', total: 'Total condonado', estados: [EstadoPago.CONDONADO] },
  { valor: 'TODAS', etiqueta: 'Todas', total: '', estados: null }
];

type Pestana = 'deudas' | 'pagos' | 'convenios';

/** Resumen de la cuenta de un ciudadano: fila de la lista y cabecera del detalle. */
interface ResumenCuenta {
  ciudadano: Usuario2;
  porPagar: number;
  cantidadPorPagar: number;
  /** Parte de porPagar que corresponde a cuotas de convenio. */
  enCuotas: number;
  vencido: number;
  /** Parte de lo vencido que es recargo por mora. */
  recargos: number;
  cantidadVencidas: number;
  mayorAtraso: number;
  proximoVencimiento: string | null;
  situacion: Situacion;
}

interface FilaDeuda {
  deuda: Deuda;
  /** precio − monto base: negativo es descuento por pronto pago; positivo, recargo por mora. */
  ajuste: number;
  /** Días desde el vencimiento: positivo si ya venció, negativo si falta. */
  dias: number;
  /** Pago que la canceló (solo deudas pagadas). */
  pago?: Pago;
  /** Condonación aplicada (total, o solo del recargo). */
  condonacion?: Condonacion;
}

interface FilaPago {
  pago: Pago;
  /** Lo que sumaban las deudas pagadas. */
  subtotal: number;
  /** Diferencia entre el subtotal y lo cobrado (código de descuento). */
  descuento: number;
}

interface FilaConvenio {
  convenio: Convenio;
  deudasRepactadas: string[];
  cuotasPagadas: number;
  saldo: number;
  progreso: number;
}

function esCobrable(deuda: Deuda): boolean {
  return deuda.estado === EstadoPago.VIGENTE || deuda.estado === EstadoPago.VENCIDO;
}

function sumarPrecios(deudas: Deuda[]): number {
  return deudas.reduce((suma, d) => suma + d.precio, 0);
}

/**
 * Vista del Administrador: estado de cuenta de los ciudadanos.
 * - Sin ciudadano elegido: lista de todas las cuentas con su situación de pago.
 * - Con ?usuario=<id>: deudas, pagos, convenios y condonaciones de ese ciudadano.
 */
@Component({
  selector: 'app-estado-cuenta',
  templateUrl: './estado-cuenta.component.html',
  styleUrls: ['./estado-cuenta.component.css']
})
export class EstadoCuentaComponent implements OnInit, OnDestroy {

  // ---------- Lista de cuentas ----------
  cuentas: ResumenCuenta[] = [];
  textoBusqueda: string = '';
  situacionFiltro: Situacion | '' = '';

  // ---------- Detalle de un ciudadano ----------
  cuenta: ResumenCuenta | null = null;
  /** Identificador de la URL que no corresponde a ningún ciudadano. */
  usuarioNoEncontrado: string = '';
  pestana: Pestana = 'deudas';
  filtroDeudas: FiltroDeudas = 'POR_PAGAR';

  deudas: FilaDeuda[] = [];
  pagos: FilaPago[] = [];
  convenios: FilaConvenio[] = [];
  condonaciones: Condonacion[] = [];

  // Para usar enums y etiquetas en el HTML
  readonly EstadoPago = EstadoPago;
  readonly EstadoConvenio = EstadoConvenio;
  readonly filtrosDeudas = FILTROS_DEUDAS;
  readonly situaciones = Object.keys(ETIQUETAS_SITUACION) as Situacion[];
  readonly etiquetaSituacion = ETIQUETAS_SITUACION;
  readonly colorSituacion = COLOR_SITUACION;
  readonly etiquetaEstado = ETIQUETAS_ESTADO_PAGO;
  readonly etiquetaConvenio = ETIQUETAS_ESTADO_CONVENIO;
  readonly etiquetaCondonacion = ETIQUETAS_TIPO_CONDONACION;
  readonly nombreMetodo = NOMBRE_METODO_PAGO;

  private ciudadanos: Usuario2[] = [];
  private usuarioMostrado: string = '';
  private suscripcion?: Subscription;

  constructor(
    private auth: AuthService,
    private deudasService: DeudasService,
    private pagoService: PagoService,
    private conveniosService: ConveniosService,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.ciudadanos = this.auth.listarCiudadanos();

    // El ciudadano elegido vive en la URL (?usuario=u1): así Cobranza puede enlazar directo
    // y el botón "Atrás" del navegador vuelve a la lista.
    const usuarioId$ = this.route.queryParamMap.pipe(
      map(params => params.get('usuario') ?? ''),
      distinctUntilChanged()
    );

    this.suscripcion = usuarioId$.pipe(
      switchMap(usuarioId => combineLatest([
        of(usuarioId),
        this.deudasService.todas$(),
        usuarioId ? this.pagoService.pagosDeUsuario$(usuarioId) : of([] as Pago[]),
        this.conveniosService.todos$(),
        this.conveniosService.condonacionesRegistradas$()
      ]))
    ).subscribe(([usuarioId, deudas, pagos, convenios, condonaciones]) =>
      this.armar(usuarioId, deudas, pagos, convenios, condonaciones)
    );
  }

  ngOnDestroy(): void {
    this.suscripcion?.unsubscribe();
  }

  // ---------- Lista de cuentas ----------

  get cuentasFiltradas(): ResumenCuenta[] {
    const texto = this.textoBusqueda.trim().toLowerCase();
    return this.cuentas.filter(c =>
      (this.situacionFiltro === '' || c.situacion === this.situacionFiltro) &&
      (texto === '' ||
        c.ciudadano.nombre.toLowerCase().includes(texto) ||
        c.ciudadano.correo.toLowerCase().includes(texto))
    );
  }

  get totalPorPagarFiltrado(): number {
    return this.cuentasFiltradas.reduce((suma, c) => suma + c.porPagar, 0);
  }

  get totalVencidoFiltrado(): number {
    return this.cuentasFiltradas.reduce((suma, c) => suma + c.vencido, 0);
  }

  get hayFiltros(): boolean {
    return this.textoBusqueda !== '' || this.situacionFiltro !== '';
  }

  cantidadConSituacion(situacion: Situacion): number {
    return this.cuentas.filter(c => c.situacion === situacion).length;
  }

  limpiarFiltros(): void {
    this.textoBusqueda = '';
    this.situacionFiltro = '';
  }

  porCiudadano(_indice: number, cuenta: ResumenCuenta): string {
    return cuenta.ciudadano.id;
  }

  // ---------- Detalle: deudas ----------

  get filtroActual(): OpcionFiltro {
    return FILTROS_DEUDAS.find(f => f.valor === this.filtroDeudas) ?? FILTROS_DEUDAS[0];
  }

  /** Por pagar: lo más urgente primero. En los demás filtros: lo más reciente primero. */
  get deudasFiltradas(): FilaDeuda[] {
    const orden = this.filtroDeudas === 'POR_PAGAR' ? 1 : -1;
    return this.filasEn(this.filtroDeudas)
      .sort((a, b) => orden * a.deuda.fechaVencimiento.localeCompare(b.deuda.fechaVencimiento));
  }

  get totalDeudasFiltradas(): number {
    return this.deudasFiltradas.reduce((suma, f) => suma + f.deuda.precio, 0);
  }

  cantidadEn(filtro: FiltroDeudas): number {
    return this.filasEn(filtro).length;
  }

  porDeuda(_indice: number, fila: FilaDeuda): number {
    return fila.deuda.id;
  }

  // ---------- Detalle: pagos, convenios y condonaciones ----------

  get totalPagado(): number {
    return this.pagos.reduce((suma, p) => suma + p.pago.total, 0);
  }

  get totalCondonado(): number {
    return this.condonaciones.reduce((suma, c) => suma + c.montoCondonado, 0);
  }

  get conveniosVigentes(): number {
    return this.convenios.filter(f => f.convenio.estado === EstadoConvenio.VIGENTE).length;
  }

  cambiarPestana(pestana: Pestana): void {
    this.pestana = pestana;
  }

  /** "1 deuda", "3 deudas". */
  plural(cantidad: number, singular: string, plural: string): string {
    return `${cantidad} ${cantidad === 1 ? singular : plural}`;
  }

  // ---------- Armado de los datos ----------

  private armar(usuarioId: string, deudas: Deuda[], pagos: Pago[], convenios: Convenio[], condonaciones: Condonacion[]): void {
    this.cuentas = this.ciudadanos
      .map(ciudadano => this.resumir(ciudadano, deudas.filter(d => d.usuarioId === ciudadano.id)))
      // Primero quien más debe vencido; después quien más debe en total
      .sort((a, b) => b.vencido - a.vencido || b.porPagar - a.porPagar || a.ciudadano.nombre.localeCompare(b.ciudadano.nombre));

    const cuenta = this.cuentas.find(c => c.ciudadano.id === usuarioId) ?? null;
    this.usuarioNoEncontrado = usuarioId !== '' && cuenta === null ? usuarioId : '';
    this.cuenta = cuenta;

    if (usuarioId !== this.usuarioMostrado) {
      // Otro ciudadano: se parte desde la primera pestaña
      this.pestana = 'deudas';
      this.filtroDeudas = 'POR_PAGAR';
      this.usuarioMostrado = usuarioId;
    }

    if (cuenta === null) {
      this.deudas = [];
      this.pagos = [];
      this.convenios = [];
      this.condonaciones = [];
      return;
    }

    // Un pago puede cancelar varias deudas: se ubica cada deuda dentro de su pago
    const pagoPorDeuda = new Map<number, Pago>();
    pagos.forEach(pago => pago.items.forEach(item => pagoPorDeuda.set(item.id, pago)));

    const propiasCondonaciones = condonaciones.filter(c => c.usuarioId === usuarioId);
    const condonacionPorDeuda = new Map(propiasCondonaciones.map(c => [c.deudaId, c]));

    this.deudas = deudas
      .filter(d => d.usuarioId === usuarioId)
      .map(deuda => ({
        deuda,
        ajuste: deuda.precio - deuda.montoBase,
        dias: diasDesde(deuda.fechaVencimiento),
        pago: deuda.estado === EstadoPago.PAGADO ? pagoPorDeuda.get(deuda.id) : undefined,
        condonacion: condonacionPorDeuda.get(deuda.id)
      }));

    this.pagos = pagos
      .map(pago => {
        const subtotal = pago.items.reduce((suma, item) => suma + item.precio, 0);
        return { pago, subtotal, descuento: Math.max(0, Math.round(subtotal - pago.total)) };
      })
      .sort((a, b) => b.pago.fecha.getTime() - a.pago.fecha.getTime());

    const deudasPorId = new Map(deudas.map(d => [d.id, d]));
    this.convenios = convenios
      .filter(c => c.usuarioId === usuarioId)
      .map(convenio => {
        const cuotas = convenio.cuotaIds
          .map(id => deudasPorId.get(id))
          .filter((d): d is Deuda => d !== undefined);
        const pagadas = cuotas.filter(d => d.estado === EstadoPago.PAGADO).length;
        return {
          convenio,
          deudasRepactadas: convenio.deudaIds.map(id => deudasPorId.get(id)?.nombre ?? `Deuda #${id}`),
          cuotasPagadas: pagadas,
          saldo: sumarPrecios(cuotas.filter(esCobrable)),
          progreso: cuotas.length === 0 ? 0 : Math.round(pagadas / cuotas.length * 100)
        };
      })
      .reverse(); // lo más reciente primero

    this.condonaciones = [...propiasCondonaciones].reverse();
  }

  private resumir(ciudadano: Usuario2, deudas: Deuda[]): ResumenCuenta {
    // Las deudas "en convenio" no se cuentan: ahora se cobran a través de sus cuotas
    const porPagar = deudas.filter(esCobrable);
    const vencidas = porPagar.filter(d => d.estado === EstadoPago.VENCIDO);
    const vigentes = porPagar.filter(d => d.estado === EstadoPago.VIGENTE);

    let situacion: Situacion = 'AL_DIA';
    if (vencidas.length > 0) {
      situacion = 'MOROSO';
    } else if (vigentes.length > 0) {
      situacion = 'POR_VENCER';
    }

    return {
      ciudadano,
      porPagar: sumarPrecios(porPagar),
      cantidadPorPagar: porPagar.length,
      enCuotas: sumarPrecios(porPagar.filter(d => d.esCuota)),
      vencido: sumarPrecios(vencidas),
      recargos: vencidas.reduce((suma, d) => suma + Math.max(0, d.precio - d.montoBase), 0),
      cantidadVencidas: vencidas.length,
      mayorAtraso: vencidas.reduce((mayor, d) => Math.max(mayor, diasDesde(d.fechaVencimiento)), 0),
      proximoVencimiento: vigentes.map(d => d.fechaVencimiento).sort()[0] ?? null,
      situacion
    };
  }

  private filasEn(filtro: FiltroDeudas): FilaDeuda[] {
    const estados = FILTROS_DEUDAS.find(f => f.valor === filtro)?.estados ?? null;
    return estados === null ? [...this.deudas] : this.deudas.filter(f => estados.includes(f.deuda.estado));
  }
}
