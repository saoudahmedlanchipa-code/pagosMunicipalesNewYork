import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private usuarios = [
    { usuario: 'admin123', password: '12345678' }
  ];

  constructor() { }

  public registrarUsuario(nuevoUsuario: any): void {
    this.usuarios.push(nuevoUsuario);
    // Imprime la lista de usuarios en la consola
    console.log('NUEVO USUARIO REGISTRADO. Lista actual:', this.usuarios);
  }

  public validarUsuario(usuarioInput: string, passwordInput: string): boolean {
    console.log(`INTENTANDO INICIAR SESIÓN CON: Usuario: "${usuarioInput}" / Pass: "${passwordInput}"`);
    console.log('Lista de usuarios disponibles en el servicio:', this.usuarios);
    
    return this.usuarios.some(
      u => u.usuario === usuarioInput && u.password === passwordInput
    );
  }
}