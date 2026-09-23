import { TipoConcepto } from '../enums/tipo-concepto.enum';

/**
 * DTO utilizado por el Administrador al crear un nuevo
 * concepto de cobro (sin id, generado por el backend/servicio).
 */
export interface CrearConceptoDto {
  nombre: string;
  tipo: TipoConcepto;
  descripcion: string;
  montoBase: number;
  recargoPorcentaje: number;
  descuentoPorcentaje: number;
}
