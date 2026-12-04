import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

import { AuthService } from '../../services/auth.service';
import { PerfilService } from '../../services/perfil.service';
import { DatosPerfil } from '../../shared/models';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {

  menuAbierto = false;

  // Foto de perfil: se actualiza sola cuando el usuario la cambia en Perfil
  datosPerfil$: Observable<DatosPerfil>;

  constructor(public auth: AuthService, private router: Router, private perfilService: PerfilService) {
    this.datosPerfil$ = this.perfilService.getDatosPerfil$();
  }

  /** Iniciales del usuario para el avatar (máximo dos letras). */
  get iniciales(): string {
    const nombre = this.auth.getUsuarioActual()?.nombre ?? '';
    return nombre
      .split(' ')
      .filter(parte => parte.length > 0)
      .slice(0, 2)
      .map(parte => parte[0].toUpperCase())
      .join('');
  }

  alternarMenu(): void {
    this.menuAbierto = !this.menuAbierto;
  }

  cerrarMenu(): void {
    this.menuAbierto = false;
  }

  cerrarSesion(): void {
    this.cerrarMenu();
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
