export type Rol = 'Ciudadano' | 'Administrador';

export interface Usuario2 {
  id: string;
  nombre: string;
  correo: string;
  clave: string;
  rol: Rol;
}
