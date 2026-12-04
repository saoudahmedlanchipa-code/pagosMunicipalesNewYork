import { EstadoConvenio } from '../enums/estado-convenio.enum';

/**
 * Convenio de pago: varias deudas de un ciudadano se reemplazan
 * por un pie (opcional) y cuotas mensuales que se pagan desde el carrito.
 */
export interface Convenio {
  id: number;
  usuarioId: string;
  deudaIds: number[];   // deudas originales (quedan EN_CONVENIO)
  cuotaIds: number[];   // deudas nuevas generadas: pie + cuotas
  montoTotal: number;
  pie: number;
  numeroCuotas: number;
  valorCuota: number;
  fechaCreacion: string; // formato AAAA-MM-DD
  estado: EstadoConvenio;
}

/**
 * Una fila del plan de pago (vista previa antes de confirmar el convenio).
 */
export interface CuotaSimulada {
  numero: number;        // 0 = pie
  etiqueta: string;
  monto: number;
  fechaVencimiento: string; // formato AAAA-MM-DD
}
