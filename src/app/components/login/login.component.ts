import { Component } from '@angular/core';
import { AuthService } from '../../auth.service';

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

  constructor(private authService: AuthService) {}

  public iniciarSesion(): void {
    const esValido = this.authService.validarUsuario(this.usuarioInput, this.passwordInput);

    if (esValido) {
      this.mensaje = `¡Inicio de sesión exitoso! Bienvenido ${this.usuarioInput}.`;
      
    } else {
      this.mensaje = 'Usuario o contraseña incorrectos.';
    }
    this.mostrarMensaje = true;
  }
}