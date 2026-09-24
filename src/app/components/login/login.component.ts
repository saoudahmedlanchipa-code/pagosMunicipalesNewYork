import { Component } from '@angular/core';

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

  public iniciarSesion(): void {
    if (this.usuarioInput === 'admin123' && this.passwordInput === '12345678') {
      this.mensaje = '¡Inicio de sesión exitoso!';
    } else {
      this.mensaje = 'Usuario o contraseña incorrectos.';
    }
    this.mostrarMensaje = true;
  }
}