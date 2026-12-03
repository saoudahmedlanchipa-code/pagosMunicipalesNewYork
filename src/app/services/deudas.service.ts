import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';

import {
  AsignarDeudaDto,
  Deuda,
  ETIQUETAS_ESTADO_PAGO,
  ETIQUETAS_TIPO_CONCEPTO,
  EstadoPago,
  TipoCondonacion
} from '../shared/models';
import { hoyTexto } from '../shared/utils/fechas';
import { ConceptosService, Tarifa } from './conceptos.service';

/** Estados en que una deuda todavía se puede cobrar, repactar o condonar. */
const ESTADOS_COBRABLES: EstadoPago[] = [EstadoPago.VIGENTE, EstadoPago.VENCIDO];

/** Deuda tal como puede venir de localStorage: las más antiguas no traen la tarifa. */
type DeudaGuardada = Omit<Deuda, keyof Tarifa> & Partial<Tarifa>;

/**
 * Deudas de todos los ciudadanos.
 * - El Administrador las asigna (asignarDeuda), las repacta (convenios) o las condona.
 * - Cada ciudadano ve solo las suyas (deudasDeUsuario$).
 * Se guardan en localStorage para que no se pierdan al recargar (F5).
 */
@Injectable({
  providedIn: 'root'
})
export class DeudasService {

  private readonly LLAVE = 'deudasAsignadas';

  private deudas: Deuda[];
  private deudas$: BehaviorSubject<Deuda[]>;

  constructor(private conceptosService: ConceptosService) {
    this.deudas = this.cargar().map(deuda => this.normalizar(deuda));
    this.deudas$ = new BehaviorSubject<Deuda[]>(this.deudas);
    this.guardar();
  }

  /** Deudas de un ciudadano. Se actualiza sola cuando el admin asigna una nueva. */
  deudasDeUsuario$(usuarioId: string): Observable<Deuda[]> {
    return this.deudas$.pipe(
      map(lista => lista.filter(deuda => deuda.usuarioId === usuarioId))
    );
  }

  /** Todas las deudas de todos los ciudadanos (vistas del Administrador). */
  todas$(): Observable<Deuda[]> {
    return this.deudas$.asObservable();
  }

  buscarPorId(id: number): Deuda | undefined {
    return this.deudas.find(deuda => deuda.id === id);
  }

  /** El Administrador asigna un concepto del catálogo a un ciudadano. */
  asignarDeuda(dto: AsignarDeudaDto): Deuda {
    const concepto = this.conceptosService.buscarPorId(dto.conceptoId);
    if (!concepto) {
      throw new Error('El concepto seleccionado no existe.');
    }

    const estado = this.estadoSegunFecha(dto.fechaVencimiento);
    const nueva: Deuda = {
      id: this.siguienteId(),
      usuarioId: dto.usuarioId,
      conceptoId: concepto.id,
      tipo: concepto.tipo,
      nombre: concepto.nombre,
      nameC: ETIQUETAS_TIPO_CONCEPTO[concepto.tipo],
      montoBase: concepto.montoBase,
      recargoPorcentaje: concepto.recargoPorcentaje,
      descuentoPorcentaje: concepto.descuentoPorcentaje,
      precio: this.conceptosService.precioSegunEstado(concepto, estado),
      estado,
      fechaVencimiento: dto.fechaVencimiento
    };

    this.deudas = [...this.deudas, nueva];
    this.guardar();
    return nueva;
  }

  /** Después de un pago aprobado (HU-13) las deudas quedan pagadas. */
  marcarPagadas(ids: number[]): void {
    this.deudas = this.deudas.map(deuda =>
      ids.includes(deuda.id) ? { ...deuda, estado: EstadoPago.PAGADO } : deuda
    );
    this.cerrarConveniosPagados();
    this.guardar();
  }

  /**
   * Convenio: las deudas originales quedan EN_CONVENIO (ya no se pagan directo)
   * y se agregan el pie y las cuotas como deudas nuevas del ciudadano.
   */
  aplicarConvenio(convenioId: number, deudaIds: number[], cuotas: Omit<Deuda, 'id'>[]): Deuda[] {
    let siguiente = this.siguienteId();
    const nuevas: Deuda[] = cuotas.map(cuota => ({ ...cuota, id: siguiente++ }));

    this.deudas = [
      ...this.deudas.map(deuda => deudaIds.includes(deuda.id)
        ? { ...deuda, estado: EstadoPago.EN_CONVENIO, convenioId }
        : deuda),
      ...nuevas
    ];
    this.guardar();
    return nuevas;
  }

  /** Anular un convenio: sus cuotas se anulan y las deudas originales vuelven a cobrarse. */
  revertirConvenio(convenioId: number): void {
    this.deudas = this.deudas.map(deuda => {
      if (deuda.convenioId !== convenioId) {
        return deuda;
      }
      if (deuda.esCuota) {
        return { ...deuda, estado: EstadoPago.ANULADO };
      }
      return this.conPrecioSegunEstado({
        ...deuda,
        convenioId: undefined,
        estado: this.estadoSegunFecha(deuda.fechaVencimiento)
      });
    });
    this.guardar();
  }

  /** Cuánto se perdonaría de una deuda con cada tipo de condonación. */
  montoCondonable(deuda: Deuda, tipo: TipoCondonacion): number {
    if (tipo === TipoCondonacion.TOTAL) {
      return deuda.precio;
    }
    if (deuda.estado !== EstadoPago.VENCIDO || deuda.recargoPorcentaje === 0) {
      return 0;
    }
    return deuda.precio - this.conPrecioSegunEstado({ ...deuda, recargoPorcentaje: 0 }).precio;
  }

  /** Condona una deuda (o solo su recargo). Devuelve el monto perdonado. */
  condonar(deudaId: number, tipo: TipoCondonacion): number {
    const deuda = this.buscarPorId(deudaId);
    if (!deuda) {
      throw new Error('La deuda seleccionada no existe.');
    }
    if (deuda.esCuota) {
      throw new Error('Las cuotas de un convenio no se condonan: anula el convenio primero.');
    }
    if (!ESTADOS_COBRABLES.includes(deuda.estado)) {
      throw new Error(`La deuda está "${ETIQUETAS_ESTADO_PAGO[deuda.estado]}": solo se condonan deudas vigentes o vencidas.`);
    }

    const monto = this.montoCondonable(deuda, tipo);
    if (monto <= 0) {
      throw new Error('Esta deuda no tiene recargo por mora que condonar.');
    }

    const actualizada: Deuda = tipo === TipoCondonacion.TOTAL
      ? { ...deuda, estado: EstadoPago.CONDONADO }
      : this.conPrecioSegunEstado({ ...deuda, recargoPorcentaje: 0 });

    this.deudas = this.deudas.map(d => d.id === deudaId ? actualizada : d);
    this.guardar();
    return monto;
  }

  /** Si la fecha de vencimiento ya pasó, la deuda está vencida. */
  estadoSegunFecha(fechaVencimiento: string): EstadoPago {
    return fechaVencimiento < hoyTexto() ? EstadoPago.VENCIDO : EstadoPago.VIGENTE;
  }

  /** Cuando se paga la última cuota de un convenio, sus deudas originales quedan pagadas. */
  private cerrarConveniosPagados(): void {
    const convenios = new Set(
      this.deudas.filter(d => d.esCuota && d.convenioId !== undefined).map(d => d.convenioId)
    );
    convenios.forEach(convenioId => {
      const cuotas = this.deudas.filter(d => d.esCuota && d.convenioId === convenioId);
      if (cuotas.every(cuota => cuota.estado === EstadoPago.PAGADO)) {
        this.deudas = this.deudas.map(d =>
          d.convenioId === convenioId && !d.esCuota && d.estado === EstadoPago.EN_CONVENIO
            ? { ...d, estado: EstadoPago.PAGADO }
            : d
        );
      }
    });
  }

  /**
   * Pone al día una deuda guardada:
   * - completa la tarifa en deudas creadas antes de que existiera ese dato,
   * - "en convenio" sin un convenio real vuelve a vigente o vencida,
   * - una deuda vigente cuya fecha ya pasó queda vencida (y se le aplica el recargo).
   */
  private normalizar(guardada: DeudaGuardada): Deuda {
    const concepto = this.conceptosService.buscarPorId(guardada.conceptoId);
    let deuda: Deuda = {
      ...guardada,
      montoBase: guardada.montoBase ?? concepto?.montoBase ?? guardada.precio,
      recargoPorcentaje: guardada.recargoPorcentaje ?? concepto?.recargoPorcentaje ?? 0,
      descuentoPorcentaje: guardada.descuentoPorcentaje ?? concepto?.descuentoPorcentaje ?? 0
    };

    if (deuda.estado === EstadoPago.EN_CONVENIO && deuda.convenioId === undefined) {
      deuda = { ...deuda, estado: this.estadoSegunFecha(deuda.fechaVencimiento) };
    }
    if (deuda.estado === EstadoPago.VIGENTE) {
      deuda = { ...deuda, estado: this.estadoSegunFecha(deuda.fechaVencimiento) };
    }
    return ESTADOS_COBRABLES.includes(deuda.estado) ? this.conPrecioSegunEstado(deuda) : deuda;
  }

  private conPrecioSegunEstado(deuda: Deuda): Deuda {
    return { ...deuda, precio: this.conceptosService.precioSegunEstado(deuda, deuda.estado) };
  }

  private siguienteId(): number {
    return this.deudas.reduce((mayor, deuda) => Math.max(mayor, deuda.id), 0) + 1;
  }

  private guardar(): void {
    try {
      localStorage.setItem(this.LLAVE, JSON.stringify(this.deudas));
    } catch {
      // sin espacio o modo privado: las deudas siguen funcionando en memoria
    }
    this.deudas$.next(this.deudas);
  }

  private cargar(): DeudaGuardada[] {
    try {
      const texto = localStorage.getItem(this.LLAVE);
      if (texto !== null) {
        return JSON.parse(texto);
      }
    } catch {
      // si el dato guardado está dañado, se parte con las deudas de ejemplo
    }
    return this.deudasIniciales();
  }

  /** Deudas de ejemplo para los dos ciudadanos de prueba (el estado sale de la fecha). */
  private deudasIniciales(): DeudaGuardada[] {
    const ejemplo: [string, string, string][] = [
      // [usuarioId, conceptoId, vencimiento]
      ['u1', 'c1', '2026-12-15'],
      ['u1', 'c2', '2026-09-30'],
      ['u1', 'c3', '2026-11-30'],
      ['u1', 'c4', '2026-12-10'],
      ['u1', 'c5', '2026-08-31'],
      ['u1', 'c6', '2026-12-31'],
      ['u2', 'c4', '2026-12-10'],
      ['u2', 'c7', '2026-10-01'],
      ['u2', 'c8', '2026-07-15'],
      ['u2', 'c1', '2026-11-05']
    ];

    return ejemplo.map(([usuarioId, conceptoId, fechaVencimiento], indice) => {
      const concepto = this.conceptosService.buscarPorId(conceptoId)!;
      return {
        id: indice + 1,
        usuarioId,
        conceptoId,
        tipo: concepto.tipo,
        nombre: concepto.nombre,
        nameC: ETIQUETAS_TIPO_CONCEPTO[concepto.tipo],
        precio: concepto.montoBase,
        estado: this.estadoSegunFecha(fechaVencimiento),
        fechaVencimiento
      };
    });
  }
}
