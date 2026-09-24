import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { RolUsuario, Usuario } from 'src/app/shared/models';

@Injectable({
  providedIn: 'root',
})
export class PerfilService {
  // Datos de prueba mientras el login no esté conectado
  private usuario$: BehaviorSubject<Usuario> = new BehaviorSubject<Usuario>({
    id: '1',
    rut: '12.345.678-9',
    nombre: 'Juanito',
    apellido: 'Pérez',
    email: 'juanito.perez@mail.com',
    rol: RolUsuario.CIUDADANO,
  });

  public getUsuario$(): Observable<Usuario> {
    return this.usuario$.asObservable();
  }

  public actualizarUsuario(usuario: Usuario): void {
    this.usuario$.next({ ...usuario });
  }
}