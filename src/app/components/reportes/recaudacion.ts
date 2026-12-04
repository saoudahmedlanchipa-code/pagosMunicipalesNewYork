import { EstadoPago, ETIQUETAS_TIPO_CONCEPTO, ItemCarrito, Pago, TipoConcepto } from '../../shared/models';
import { aTextoFecha } from '../../shared/utils/fechas';

export interface FiltrosReporte {
  desde: string;
  hasta: string;
  tipo: TipoConcepto | '';
}

interface FilaReporte {
  tipo: TipoConcepto;
  cantidad: number;
  centavos: number;
}

const tipos = Object.values(TipoConcepto);

function tipoDelItem(item: ItemCarrito): TipoConcepto {
  return tipos.find(tipo => tipo === item.tipo)
    ?? tipos.find(tipo => ETIQUETAS_TIPO_CONCEPTO[tipo] === item.nameC)
    ?? TipoConcepto.OTRO;
}

// Distribuye el importe final según el precio de cada ítem. Redondear los
// acumulados garantiza que el último centavo también quede asignado.
function repartirPago(pago: Pago): number[] {
  const total = Math.round(pago.total * 100);
  const precios = pago.items.map(item => Math.round(item.precio * 100));
  const base = precios.reduce((suma, precio) => suma + precio, 0);
  let acumulado = 0;
  let asignado = 0;
  return precios.map((precio, indice) => {
    acumulado += precio;
    const proporcion = base > 0 ? acumulado / base : (indice + 1) / precios.length;
    const siguiente = Math.round(total * proporcion);
    const importe = siguiente - asignado;
    asignado = siguiente;
    return importe;
  });
}

export function calcularReporte(pagos: Pago[], filtros: FiltrosReporte) {
  const grupos = new Map<TipoConcepto, FilaReporte>();
  let transacciones = 0;
  let cantidad = 0;
  let centavos = 0;

  for (const pago of pagos) {
    if (pago.estado !== EstadoPago.PAGADO) continue;
    const fecha = aTextoFecha(pago.fecha);
    if ((filtros.desde && fecha < filtros.desde) || (filtros.hasta && fecha > filtros.hasta)) continue;

    const importes = repartirPago(pago);
    let incluido = false;
    pago.items.forEach((item, indice) => {
      const tipo = tipoDelItem(item);
      if (filtros.tipo && filtros.tipo !== tipo) return;
      const fila = grupos.get(tipo) ?? { tipo, cantidad: 0, centavos: 0 };
      fila.cantidad++;
      fila.centavos += importes[indice];
      grupos.set(tipo, fila);
      centavos += importes[indice];
      cantidad++;
      incluido = true;
    });
    if (incluido) transacciones++;
  }

  const filas = Array.from(grupos.values()).sort((a, b) => b.centavos - a.centavos);
  return { filas, centavos, transacciones, cantidad };
}
