import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service'; // el mismo servicio que usa el login
 
@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  public nombreInput: string = '';
  public apellidoInput: string = '';
  public usuarioInput: string = '';
  public correoInput: string = '';
  public passwordInput: string = '';
 
  public mensaje: string = '';
  public mostrarMensaje: boolean = false;
 
  constructor(private authService: AuthService) {}
 
  public registrarUsuario(): void {
    if (this.nombreInput && this.apellidoInput && this.usuarioInput && this.correoInput && this.passwordInput) {
 
      const creado = this.authService.registrarUsuario(
        `${this.nombreInput} ${this.apellidoInput}`,
        this.correoInput,
        this.passwordInput
      );
 
      this.mensaje = creado
        ? `¡Cuenta creada con éxito! Inicia sesión con tu correo ${this.correoInput}.`
        : 'Ya existe una cuenta con ese correo.';
    } else {
      this.mensaje = 'Por favor, completa todos los campos obligatorios.';
    }
    this.mostrarMensaje = true;
  }
}
