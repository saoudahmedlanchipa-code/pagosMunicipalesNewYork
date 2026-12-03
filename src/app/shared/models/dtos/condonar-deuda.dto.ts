import { TipoCondonacion } from '../enums/tipo-condonacion.enum';

/**
 * DTO que envía el Administrador al condonar una deuda.
 */
export interface CondonarDeudaDto {
  deudaId: number;
  tipo: TipoCondonacion;
  motivo: string;
}
