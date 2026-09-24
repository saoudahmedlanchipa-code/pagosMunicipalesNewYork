import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { IPerfil } from '../interfaces/perfil.interface';

@Injectable({
  providedIn: 'root',
})
export class PerfilService {
  // Datos de prueba mientras no tengamos backend
  private perfil$: BehaviorSubject<IPerfil> = new BehaviorSubject<IPerfil>({
    nombre: 'Juanito perez',
    correo: 'juanito.perez@mail.com',
    imagen: '',
  });

  public getPerfil$(): Observable<IPerfil> {
    return this.perfil$.asObservable();
  }

  public actualizarPerfil(perfil: IPerfil): void {
    this.perfil$.next({ ...perfil });
  }
}