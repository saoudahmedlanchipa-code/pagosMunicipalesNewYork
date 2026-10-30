import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { AuthService } from 'src/app/services/auth.service';
import { RolUsuario, Usuario } from 'src/app/shared/models';

@Injectable({
  providedIn: 'root',
})
export class PerfilService {
  // Los datos salen de la sesión iniciada en el login (AuthService)
  private usuario$: BehaviorSubject<Usuario>;

  constructor(private auth: AuthService) {
    this.usuario$ = new BehaviorSubject<Usuario>(this.desdeSesion());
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
