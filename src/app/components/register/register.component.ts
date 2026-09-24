import { Component } from '@angular/core';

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

  public registrarUsuario(): void {
    if (this.nombreInput && this.apellidoInput && this.usuarioInput && this.correoInput && this.passwordInput) {
      this.mensaje = `¡Cuenta creada con éxito para el usuario ${this.usuarioInput}!`;
    } else {
      this.mensaje = 'Por favor, completa todos los campos obligatorios.';
    }
    this.mostrarMensaje = true;
  }
}