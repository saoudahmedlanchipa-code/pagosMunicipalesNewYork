import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { AuthService } from 'src/app/services/auth.service';
import { DatosPerfil, RolUsuario, Usuario } from 'src/app/shared/models';

@Injectable({
  providedIn: 'root',
})
export class PerfilService {
  // Los datos salen de la sesión iniciada en el login (AuthService)
  private usuario$: BehaviorSubject<Usuario>;

  // Foto, teléfono y dirección. Viven en el servicio (no en el componente)
  // para que no se pierdan al cambiar de página y el navbar también los vea.
  private datosPerfil$: BehaviorSubject<DatosPerfil>;

  constructor(private auth: AuthService) {
    this.usuario$ = new BehaviorSubject<Usuario>(this.desdeSesion());
    this.datosPerfil$ = new BehaviorSubject<DatosPerfil>(this.cargarDatos());
  }

  public getUsuario$(): Observable<Usuario> {
    // Se relee la sesión por si cambió de usuario desde la última visita
    this.usuario$.next(this.desdeSesion());
    return this.usuario$.asObservable();
  }

  public actualizarUsuario(usuario: Usuario): void {
    // La sesión guarda el nombre completo; el correo no se edita porque es el acceso al login
    const nombreCompleto = `${usuario.nombre.trim()} ${usuario.apellido.trim()}`.trim();
    this.auth.actualizarPerfil(nombreCompleto);
    this.usuario$.next(this.desdeSesion());
  }

  public getDatosPerfil$(): Observable<DatosPerfil> {
    // Igual que getUsuario$: se relee por si inició sesión otra persona
    this.datosPerfil$.next(this.cargarDatos());
    return this.datosPerfil$.asObservable();
  }

  public actualizarDatosPerfil(datos: DatosPerfil): void {
    try {
      localStorage.setItem(this.llaveDatos(), JSON.stringify(datos));
    } catch {
      // Si el navegador no deja guardar (sin espacio), igual queda en memoria
    }
    // Todos los suscritos (perfil y navbar) reciben el cambio al instante
    this.datosPerfil$.next(datos);
  }

  /** Cada usuario tiene sus propios datos guardados. */
  private llaveDatos(): string {
    return 'datosPerfil_' + (this.auth.getUsuarioActual()?.id ?? 'invitado');
  }

  private cargarDatos(): DatosPerfil {
    const vacio: DatosPerfil = { imagen: '', telefono: '', direccion: '' };
    try {
      const texto = localStorage.getItem(this.llaveDatos());
      return texto ? { ...vacio, ...JSON.parse(texto) } : vacio;
    } catch {
      return vacio;
    }
  }

  /** Convierte el usuario de la sesión al modelo Usuario que usa la vista de perfil. */
  private desdeSesion(): Usuario {
    const actual = this.auth.getUsuarioActual();
    const [nombre = '', ...apellidos] = (actual?.nombre ?? '').trim().split(/\s+/);
    return {
      id: actual?.id ?? '',
      rut: '',
      nombre,
      apellido: apellidos.join(' '),
      email: actual?.correo ?? '',
      rol: actual?.rol === 'Administrador' ? RolUsuario.ADMINISTRADOR : RolUsuario.CIUDADANO,
    };
  }
}
