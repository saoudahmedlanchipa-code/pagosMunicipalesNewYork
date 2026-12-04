/**
 * Datos del perfil que no están en el modelo Usuario del grupo:
 * foto, teléfono y dirección. Los guarda el PerfilService por usuario.
 */
export interface DatosPerfil {
  imagen: string;    // imagen en formato data URL ('' = sin imagen, se muestran las iniciales)
  telefono: string;
  direccion: string;
}
