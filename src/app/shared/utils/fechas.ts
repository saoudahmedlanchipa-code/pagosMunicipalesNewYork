/**
 * Utilidades para las fechas AAAA-MM-DD que usan deudas y convenios.
 * Se trabaja con la fecha local y no con toISOString(), que usa UTC:
 * en Chile, después de las 21:00, toISOString() ya entrega el día siguiente.
 */

const MS_POR_DIA = 24 * 60 * 60 * 1000;

export function aTextoFecha(fecha: Date): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export function hoyTexto(): string {
  return aTextoFecha(new Date());
}

function desdeTexto(texto: string): Date {
  const [anio, mes, dia] = texto.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

/** Suma meses sin desbordar: 31 de enero + 1 mes = último día de febrero. */
export function sumarMeses(texto: string, meses: number): string {
  const [anio, mes, dia] = texto.split('-').map(Number);
  const ultimoDiaDelMes = new Date(anio, mes - 1 + meses + 1, 0).getDate();
  return aTextoFecha(new Date(anio, mes - 1 + meses, Math.min(dia, ultimoDiaDelMes)));
}

/** Días que pasaron desde la fecha hasta hoy (negativo si la fecha es futura). */
export function diasDesde(texto: string): number {
  return Math.round((desdeTexto(hoyTexto()).getTime() - desdeTexto(texto).getTime()) / MS_POR_DIA);
}
