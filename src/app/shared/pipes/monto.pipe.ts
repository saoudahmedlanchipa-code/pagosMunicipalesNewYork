import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formatea un monto en dólares, sin decimales: 1200 → "$1,200".
 * Se usa en las vistas del Administrador para que todos los montos se vean igual.
 */
@Pipe({ name: 'monto' })
export class MontoPipe implements PipeTransform {

  transform(valor: number | null | undefined): string {
    if (valor === null || valor === undefined || isNaN(valor)) {
      return '$0';
    }
    const signo = valor < 0 ? '−' : '';
    return signo + '$' + Math.abs(Math.round(valor)).toLocaleString('en-US');
  }
}
