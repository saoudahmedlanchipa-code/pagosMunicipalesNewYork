import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';

import { EstadoPago, ItemCarrito, Pago, RegistrarPagoDto } from '../shared/models';

/**
 * HU-13 Realizar pagos.
 * Simula la respuesta del banco. No hay backend, así que el resultado
 * llega a los 2 segundos a través de un Observable.
 */
@Injectable({
  providedIn: 'root'
})
export class PagoService {

  private readonly LLAVE = 'pagosRealizados';

  /** Pagos aprobados. Se guardan en localStorage para que el historial sobreviva a F5. */
  private pagosRealizados: Pago[] = this.cargar();
  private pagos$: BehaviorSubject<Pago[]> = new BehaviorSubject<Pago[]>(this.pagosRealizados);

  /**
   * Procesa un pago simulado.
   * Regla de prueba: una tarjeta que termina en 0000 se rechaza
   * (así podemos mostrar el caso de error en la presentación).
   */
  procesarPago(dto: RegistrarPagoDto, items: ItemCarrito[], total: number, numeroTarjeta: string): Observable<Pago> {
    return new Observable<Pago>(observador => {
      const temporizador = setTimeout(() => {

        if (numeroTarjeta.endsWith('0000')) {
          observador.error(new Error('El banco rechazó el pago: fondos insuficientes.'));
          return;
        }

        const pago: Pago = {
          nroTransaccion: 'TRX-' + Math.floor(100000 + Math.random() * 900000),
          usuarioId: dto.usuarioId,
          fecha: new Date(),
          metodoPago: dto.metodoPago,
          items: [...items],
          total: total,
          estado: EstadoPago.PAGADO
        };

        this.guardarPago(pago);
        observador.next(pago);
        observador.complete();
      }, 2000);

      // Si el componente se destruye antes de tiempo, se cancela la simulación
      return () => clearTimeout(temporizador);
    });
  }

  obtenerPagos(): Pago[] {
    return this.pagosRealizados;
  }

  /** Historial: pagos aprobados de un ciudadano. Se actualiza solo cuando paga algo nuevo. */
  pagosDeUsuario$(usuarioId: string): Observable<Pago[]> {
    return this.pagos$.pipe(
      map(lista => lista.filter(pago => pago.usuarioId === usuarioId))
    );
  }

  private guardarPago(pago: Pago): void {
    this.pagosRealizados = [...this.pagosRealizados, pago];
    try {
      localStorage.setItem(this.LLAVE, JSON.stringify(this.pagosRealizados));
    } catch {
      // sin espacio o modo privado: el historial sigue funcionando en memoria
    }
    this.pagos$.next(this.pagosRealizados);
  }

  private cargar(): Pago[] {
    try {
      const texto = localStorage.getItem(this.LLAVE);
      if (texto !== null) {
        const guardados: Pago[] = JSON.parse(texto);
        // JSON guarda las fechas como texto: se vuelven a convertir en Date
        return guardados.map(pago => ({ ...pago, fecha: new Date(pago.fecha) }));
      }
    } catch {
      // si el dato guardado está dañado, se parte con el historial vacío
    }
    return [];
  }
}