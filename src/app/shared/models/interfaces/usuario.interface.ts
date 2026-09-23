import { RolUsuario } from '../enums/rol-usuario.enum';

export interface Usuario {
  id: string;
  rut: string;
  nombre: string;
  apellido: string;
  email: string;
  rol: RolUsuario;
}
