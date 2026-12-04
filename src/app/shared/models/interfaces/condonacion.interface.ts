import { TipoCondonacion } from '../enums/tipo-condonacion.enum';

/**
 * Registro de una condonación aplicada por el Administrador.
 * Se guarda aparte para dejar constancia del monto y el motivo.
 */
export interface Condonacion {
  id: number;
  deudaId: number;
  usuarioId: string;
  nombreDeuda: string;
  tipo: TipoCondonacion;
  montoCondonado: number;
  motivo: string;
  fecha: string; // formato AAAA-MM-DD
}
