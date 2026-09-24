import { Component } from '@angular/core';
import { AuthService } from '../../auth.service'; // Importamos el servicio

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

  // Inyectamos AuthService en el constructor
  constructor(private authService: AuthService) {}

  public registrarUsuario(): void {
    if (this.nombreInput && this.apellidoInput && this.usuarioInput && this.correoInput && this.passwordInput) {
      
      const nuevoUsuario = {
        usuario: this.usuarioInput,
        password: this.passwordInput,
        nombre: this.nombreInput,
        correo: this.correoInput
      };

      // Guardamos en el servicio centralizado
      this.authService.registrarUsuario(nuevoUsuario);

      this.mensaje = `¡Cuenta creada con éxito para ${this.usuarioInput}! Ya puedes volver e iniciar sesión.`;
    } else {
      this.mensaje = 'Por favor, completa todos los campos obligatorios.';
    }
    this.mostrarMensaje = true;
  }
}