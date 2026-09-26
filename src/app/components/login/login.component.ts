import { Component } from '@angular/core';
import { AuthService } from '../../auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  public usuarioInput: string = '';
  public passwordInput: string = '';
  public mensaje: string = '';
  public mostrarMensaje: boolean = false;

  constructor(private authService: AuthService, private router: Router) {}
  

  public iniciarSesion(): void {
    const esValido = this.authService.validarUsuario(this.usuarioInput, this.passwordInput);

    if (esValido) {
      this.mensaje = `¡Inicio de sesión exitoso! Bienvenido ${this.usuarioInput}.`;
      setTimeout(() => {
        this.router.navigate(['/usuario']);
      }, 1500);
    } else {
      this.mensaje = 'Usuario o contraseña incorrectos.';
    }
    this.mostrarMensaje = true;
  }
}