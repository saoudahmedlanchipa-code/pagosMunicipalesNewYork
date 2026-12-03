/**
 * DTO que envía el Administrador al registrar un convenio de pago.
 * El id, el monto total y las cuotas los calcula el ConveniosService.
 */
export interface CrearConvenioDto {
  usuarioId: string;
  deudaIds: number[];
  pie: number;
  numeroCuotas: number;
  fechaPrimeraCuota: string; // formato AAAA-MM-DD
}
