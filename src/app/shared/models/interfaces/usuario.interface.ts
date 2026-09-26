import { RolUsuario } from '../enums/rol-usuario.enum';

/**
 * Representa a un usuario autenticado del sistema,
 * ya sea Ciudadano o Administrador.
 */
export interface Usuario {
  id: string;
  rut: string;
  nombre: string;
  apellido: string;
  email: string;
  rol: RolUsuario;
}
