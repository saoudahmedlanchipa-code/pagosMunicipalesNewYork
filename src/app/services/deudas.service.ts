import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';

import {
  AsignarDeudaDto,
  Deuda,
  ETIQUETAS_TIPO_CONCEPTO,
  EstadoPago
} from '../shared/models';
import { ConceptosService } from './conceptos.service';

/**
 * Deudas de todos los ciudadanos.
 * - El Administrador las asigna (asignarDeuda).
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
    this.deudas = this.cargar();
    this.deudas$ = new BehaviorSubject<Deuda[]>(this.deudas);
  }

  /** Deudas de un ciudadano. Se actualiza sola cuando el admin asigna una nueva. */
  deudasDeUsuario$(usuarioId: string): Observable<Deuda[]> {
    return this.deudas$.pipe(
      map(lista => lista.filter(deuda => deuda.usuarioId === usuarioId))
    );
  }

  /** El Administrador asigna un concepto del catálogo a un ciudadano. */
  asignarDeuda(dto: AsignarDeudaDto): Deuda {
    const concepto = this.conceptosService.buscarPorId(dto.conceptoId);
    if (!concepto) {
      throw new Error('El concepto seleccionado no existe.');
    }

    const nueva: Deuda = {
      id: this.siguienteId(),
      usuarioId: dto.usuarioId,
      conceptoId: concepto.id,
      tipo: concepto.tipo,
      nombre: concepto.nombre,
      nameC: ETIQUETAS_TIPO_CONCEPTO[concepto.tipo],
      precio: this.conceptosService.calcularMonto(concepto),
      estado: this.estadoSegunFecha(dto.fechaVencimiento),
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
    this.guardar();
  }

  /** Si la fecha de vencimiento ya pasó, la deuda nace vencida. */
  estadoSegunFecha(fechaVencimiento: string): EstadoPago {
    const hoy = new Date().toISOString().slice(0, 10);
    return fechaVencimiento < hoy ? EstadoPago.VENCIDO : EstadoPago.VIGENTE;
  }

  private siguienteId(): number {
    return this.deudas.reduce((mayor, deuda) => Math.max(mayor, deuda.id), 0) + 1;
  }

  private guardar(): void {
    localStorage.setItem(this.LLAVE, JSON.stringify(this.deudas));
    this.deudas$.next(this.deudas);
  }

  private cargar(): Deuda[] {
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

  /** Deudas de ejemplo para los dos ciudadanos de prueba. */
  private deudasIniciales(): Deuda[] {
    const ejemplo: [string, string, EstadoPago, string][] = [
      // [usuarioId, conceptoId, estado, vencimiento]
      ['u1', 'c1', EstadoPago.VIGENTE, '2026-12-15'],
      ['u1', 'c2', EstadoPago.VENCIDO, '2026-09-30'],
      ['u1', 'c3', EstadoPago.EN_CONVENIO, '2026-11-30'],
      ['u1', 'c4', EstadoPago.VIGENTE, '2026-12-10'],
      ['u1', 'c5', EstadoPago.VENCIDO, '2026-08-31'],
      ['u1', 'c6', EstadoPago.EN_CONVENIO, '2026-12-31'],
      ['u2', 'c4', EstadoPago.VIGENTE, '2026-12-10'],
      ['u2', 'c7', EstadoPago.VENCIDO, '2026-10-01']
    ];

    return ejemplo.map(([usuarioId, conceptoId, estado, fechaVencimiento], indice) => {
      const concepto = this.conceptosService.buscarPorId(conceptoId)!;
      return {
        id: indice + 1,
        usuarioId,
        conceptoId,
        tipo: concepto.tipo,
        nombre: concepto.nombre,
        nameC: ETIQUETAS_TIPO_CONCEPTO[concepto.tipo],
        precio: this.conceptosService.calcularMonto(concepto),
        estado,
        fechaVencimiento
      };
    });
  }
}
