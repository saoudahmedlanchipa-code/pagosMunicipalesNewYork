import { Component } from '@angular/core';
import { Router } from '@angular/router';
 
import { AuthService } from '../../services/auth.service';
 
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
 
  correo: string = '';
  contrasena: string = '';
  mensajeError: string = '';
 
  /** Credenciales de las cuentas simuladas definidas en AuthService */
  private readonly cuentasPrueba = {
    ciudadano: { correo: 'ciudadano@nyc.gov', contrasena: '1234' },
    admin: { correo: 'admin@nyc.gov', contrasena: 'admin1234' }
  };

  constructor(private auth: AuthService, private router: Router) { }

  /** Rellena el formulario con una cuenta de prueba e inicia sesión. */
  ingresarComo(tipo: 'ciudadano' | 'admin'): void {
    const cuenta = this.cuentasPrueba[tipo];
    this.correo = cuenta.correo;
    this.contrasena = cuenta.contrasena;
    this.IniciarSecion();
  }

  IniciarSecion(): void {
 
    this.mensajeError = '';
 
    if (!this.correo || !this.contrasena) {
      this.mensajeError = 'Debes ingresar tu correo y contraseña';
      return;
    }
    if (!this.correo.includes('@')) {
      this.mensajeError = 'Debes ingresar un correo válido';
      return;
    }
 
    const usuario = this.auth.login(this.correo, this.contrasena);
 
    if (usuario === null) {
      this.mensajeError = 'Correo o contraseña incorrectos';
      return;
    }

    this.router.navigate([usuario.rol === 'Administrador' ? '/admin' : '/usuario']);
  }
}
