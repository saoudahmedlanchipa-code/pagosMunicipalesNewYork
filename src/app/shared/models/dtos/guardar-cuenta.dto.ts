import { Rol } from '../interfaces/usuario2';

/**
 * DTO que envía el Administrador al crear o editar una cuenta (vista Cuentas).
 * El id lo genera el servicio. Al editar, una clave vacía mantiene la contraseña actual.
 */
export interface GuardarCuentaDto {
  nombre: string;
  correo: string;
  rol: Rol;
  clave: string;
}
