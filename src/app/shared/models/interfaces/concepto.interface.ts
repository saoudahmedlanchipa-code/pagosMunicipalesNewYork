import { TipoConcepto } from '../enums/tipo-concepto.enum';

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
