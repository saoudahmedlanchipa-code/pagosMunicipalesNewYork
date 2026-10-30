import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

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

  /** Pagos aprobados durante la sesión (sirve después para el historial). */
  private pagosRealizados: Pago[] = [];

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

        this.pagosRealizados.push(pago);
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
}
