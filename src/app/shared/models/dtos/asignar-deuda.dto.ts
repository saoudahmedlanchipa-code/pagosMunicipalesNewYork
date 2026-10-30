/**
 * DTO que envía el Administrador al asignar una deuda
 * a un ciudadano (el id, el monto y el estado los calcula el servicio).
 */
export interface AsignarDeudaDto {
  usuarioId: string;
  conceptoId: string;
  fechaVencimiento: string; // formato AAAA-MM-DD
}
