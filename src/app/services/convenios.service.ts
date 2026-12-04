import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import {
  Condonacion,
  CondonarDeudaDto,
  Convenio,
  CrearConvenioDto,
  CuotaSimulada,
  Deuda,
  EstadoConvenio,
  EstadoPago,
  TipoConcepto
} from '../shared/models';
import { hoyTexto, sumarMeses } from '../shared/utils/fechas';
import { DeudasService } from './deudas.service';

/** Reglas de negocio de los convenios (simuladas, no hay backend). */
export const REGLAS_CONVENIO = {
  minCuotas: 2,
  maxCuotas: 12,
  cuotaMinima: 10,
  largoMinimoMotivo: 10
};

/**
 * Convenios de pago y condonaciones que registra el Administrador.
 * Las cuotas de un convenio son deudas normales del ciudadano:
 * las paga desde el carrito igual que cualquier otra deuda.
 */
@Injectable({
  providedIn: 'root'
})
export class ConveniosService {

  private readonly LLAVE_CONVENIOS = 'conveniosRegistrados';
  private readonly LLAVE_CONDONACIONES = 'condonacionesRegistradas';

  private convenios: Convenio[] = this.cargar<Convenio>(this.LLAVE_CONVENIOS);
  private condonaciones: Condonacion[] = this.cargar<Condonacion>(this.LLAVE_CONDONACIONES);

  private convenios$ = new BehaviorSubject<Convenio[]>(this.convenios);
  private condonaciones$ = new BehaviorSubject<Condonacion[]>(this.condonaciones);

  constructor(private deudasService: DeudasService) {
    // Un convenio queda cumplido cuando el ciudadano paga su última cuota
    this.deudasService.todas$().subscribe(deudas => this.marcarCumplidos(deudas));
  }

  todos$(): Observable<Convenio[]> {
    return this.convenios$.asObservable();
  }

  condonacionesRegistradas$(): Observable<Condonacion[]> {
    return this.condonaciones$.asObservable();
  }

  /**
   * Plan de pago: pie (si hay) más N cuotas mensuales sin interés.
   * La última cuota absorbe lo que sobra al dividir, para que la suma cuadre exacta.
   */
  simular(montoTotal: number, pie: number, numeroCuotas: number, fechaPrimeraCuota: string): CuotaSimulada[] {
    const financiado = montoTotal - pie;
    const valorCuota = Math.floor(financiado / numeroCuotas);
    const plan: CuotaSimulada[] = [];

    if (pie > 0) {
      plan.push({ numero: 0, etiqueta: 'Pie', monto: pie, fechaVencimiento: hoyTexto() });
    }
    for (let i = 1; i <= numeroCuotas; i++) {
      plan.push({
        numero: i,
        etiqueta: `Cuota ${i}/${numeroCuotas}`,
        monto: i === numeroCuotas ? financiado - valorCuota * (numeroCuotas - 1) : valorCuota,
        fechaVencimiento: sumarMeses(fechaPrimeraCuota, i - 1)
      });
    }
    return plan;
  }

  /** Revisa las reglas del convenio. Devuelve el primer problema encontrado, o null si está todo bien. */
  validarConvenio(deudas: Deuda[], pie: number, numeroCuotas: number, fechaPrimeraCuota: string): string | null {
    if (deudas.length === 0) {
      return 'Selecciona al menos una deuda para repactar.';
    }
    if (deudas.some(d => d.esCuota)) {
      return 'Las cuotas de otro convenio no se pueden volver a repactar.';
    }
    if (deudas.some(d => d.estado !== EstadoPago.VIGENTE && d.estado !== EstadoPago.VENCIDO)) {
      return 'Solo se pueden repactar deudas vigentes o vencidas.';
    }
    if (new Set(deudas.map(d => d.usuarioId)).size > 1) {
      return 'Todas las deudas del convenio deben ser del mismo ciudadano.';
    }

    const total = deudas.reduce((suma, d) => suma + d.precio, 0);
    if (!(pie >= 0) || pie >= total) {
      return `El pie debe ser un monto entre $0 y $${total - 1}.`;
    }
    if (!Number.isInteger(numeroCuotas) || numeroCuotas < REGLAS_CONVENIO.minCuotas || numeroCuotas > REGLAS_CONVENIO.maxCuotas) {
      return `El número de cuotas debe estar entre ${REGLAS_CONVENIO.minCuotas} y ${REGLAS_CONVENIO.maxCuotas}.`;
    }
    if (!fechaPrimeraCuota) {
      return 'Indica la fecha de vencimiento de la primera cuota.';
    }
    if (fechaPrimeraCuota < hoyTexto()) {
      return 'La primera cuota no puede vencer en una fecha pasada.';
    }
    if (Math.floor((total - pie) / numeroCuotas) < REGLAS_CONVENIO.cuotaMinima) {
      return `Cada cuota debe ser de al menos $${REGLAS_CONVENIO.cuotaMinima}: baja el número de cuotas o el pie.`;
    }
    return null;
  }

  /** Registra el convenio: congela las deudas originales y crea el pie y las cuotas. */
  crearConvenio(dto: CrearConvenioDto): Convenio {
    const deudas = dto.deudaIds
      .map(id => this.deudasService.buscarPorId(id))
      .filter((deuda): deuda is Deuda => deuda !== undefined);

    if (deudas.length !== dto.deudaIds.length) {
      throw new Error('Una de las deudas seleccionadas ya no existe.');
    }
    if (deudas.some(d => d.usuarioId !== dto.usuarioId)) {
      throw new Error('Una de las deudas seleccionadas no pertenece al ciudadano.');
    }
    const problema = this.validarConvenio(deudas, dto.pie, dto.numeroCuotas, dto.fechaPrimeraCuota);
    if (problema) {
      throw new Error(problema);
    }

    const id = this.convenios.reduce((mayor, c) => Math.max(mayor, c.id), 0) + 1;
    const montoTotal = deudas.reduce((suma, d) => suma + d.precio, 0);
    const plan = this.simular(montoTotal, dto.pie, dto.numeroCuotas, dto.fechaPrimeraCuota);

    // Si todas las deudas son del mismo tipo, las cuotas aparecen en ese mismo grupo para el ciudadano
    const tipo = new Set(deudas.map(d => d.tipo)).size === 1 ? deudas[0].tipo : TipoConcepto.OTRO;

    const cuotas = this.deudasService.aplicarConvenio(id, dto.deudaIds, plan.map(fila => ({
      usuarioId: dto.usuarioId,
      conceptoId: '',
      tipo,
      nombre: `${fila.etiqueta} · Convenio #${id}`,
      nameC: 'Convenio de pago',
      montoBase: fila.monto,
      recargoPorcentaje: 0,
      descuentoPorcentaje: 0,
      precio: fila.monto,
      estado: this.deudasService.estadoSegunFecha(fila.fechaVencimiento),
      fechaVencimiento: fila.fechaVencimiento,
      convenioId: id,
      esCuota: true
    })));

    const convenio: Convenio = {
      id,
      usuarioId: dto.usuarioId,
      deudaIds: [...dto.deudaIds],
      cuotaIds: cuotas.map(cuota => cuota.id),
      montoTotal,
      pie: dto.pie,
      numeroCuotas: dto.numeroCuotas,
      valorCuota: Math.floor((montoTotal - dto.pie) / dto.numeroCuotas),
      fechaCreacion: hoyTexto(),
      estado: EstadoConvenio.VIGENTE
    };

    this.convenios = [...this.convenios, convenio];
    this.guardar(this.LLAVE_CONVENIOS, this.convenios, this.convenios$);
    return convenio;
  }

  /** Solo se anula un convenio vigente que todavía no tiene cuotas pagadas. */
  anularConvenio(id: number): void {
    const convenio = this.convenios.find(c => c.id === id);
    if (!convenio) {
      throw new Error('El convenio no existe.');
    }
    if (convenio.estado !== EstadoConvenio.VIGENTE) {
      throw new Error('Solo se pueden anular convenios vigentes.');
    }
    const pagadas = convenio.cuotaIds
      .filter(cuotaId => this.deudasService.buscarPorId(cuotaId)?.estado === EstadoPago.PAGADO)
      .length;
    if (pagadas > 0) {
      throw new Error(`No se puede anular el convenio #${id}: el ciudadano ya pagó ${pagadas} cuota(s).`);
    }

    this.deudasService.revertirConvenio(id);
    this.convenios = this.convenios.map(c => c.id === id ? { ...c, estado: EstadoConvenio.ANULADO } : c);
    this.guardar(this.LLAVE_CONVENIOS, this.convenios, this.convenios$);
  }

  /** Condona una deuda o su recargo, y deja registro del motivo. */
  condonar(dto: CondonarDeudaDto): Condonacion {
    const motivo = dto.motivo.trim();
    if (motivo.length < REGLAS_CONVENIO.largoMinimoMotivo) {
      throw new Error(`Explica el motivo de la condonación (al menos ${REGLAS_CONVENIO.largoMinimoMotivo} caracteres).`);
    }
    const deuda = this.deudasService.buscarPorId(dto.deudaId);
    if (!deuda) {
      throw new Error('La deuda seleccionada no existe.');
    }

    const montoCondonado = this.deudasService.condonar(dto.deudaId, dto.tipo);
    const registro: Condonacion = {
      id: this.condonaciones.reduce((mayor, c) => Math.max(mayor, c.id), 0) + 1,
      deudaId: deuda.id,
      usuarioId: deuda.usuarioId,
      nombreDeuda: deuda.nombre,
      tipo: dto.tipo,
      montoCondonado,
      motivo,
      fecha: hoyTexto()
    };

    this.condonaciones = [...this.condonaciones, registro];
    this.guardar(this.LLAVE_CONDONACIONES, this.condonaciones, this.condonaciones$);
    return registro;
  }

  private marcarCumplidos(deudas: Deuda[]): void {
    let huboCambios = false;
    this.convenios = this.convenios.map(convenio => {
      if (convenio.estado !== EstadoConvenio.VIGENTE) {
        return convenio;
      }
      const cuotas = deudas.filter(d => convenio.cuotaIds.includes(d.id));
      if (cuotas.length > 0 && cuotas.every(cuota => cuota.estado === EstadoPago.PAGADO)) {
        huboCambios = true;
        return { ...convenio, estado: EstadoConvenio.CUMPLIDO };
      }
      return convenio;
    });
    if (huboCambios) {
      this.guardar(this.LLAVE_CONVENIOS, this.convenios, this.convenios$);
    }
  }

  private guardar<T>(llave: string, lista: T[], sujeto: BehaviorSubject<T[]>): void {
    try {
      localStorage.setItem(llave, JSON.stringify(lista));
    } catch {
      // sin espacio o modo privado: los datos siguen en memoria
    }
    sujeto.next(lista);
  }

  private cargar<T>(llave: string): T[] {
    try {
      const texto = localStorage.getItem(llave);
      return texto === null ? [] : JSON.parse(texto);
    } catch {
      return [];
    }
  }
}
