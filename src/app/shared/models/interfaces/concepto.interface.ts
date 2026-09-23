import { TipoConcepto } from '../enums/tipo-concepto.enum';

/**
 * Concepto de cobro municipal administrable (contribuciones, aseo,
 * multas, patentes, permisos, etc). Gestionado por el Administrador.
 */
export interface Concepto {
  id: string;
  nombre: string;
  tipo: TipoConcepto;
  descripcion: string;
  montoBase: number;
  recargoPorcentaje: number;
  descuentoPorcentaje: number;
  activo: boolean;
}
