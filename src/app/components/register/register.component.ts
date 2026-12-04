import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service'; // el mismo servicio que usa el login
 
type Campo = 'nombre' | 'apellido' | 'usuario' | 'correo' | 'password' | 'foto';
 
/** Letras (con tildes y ñ); permite espacio, apóstrofe o guion entre palabras: "María José", "O'Brien", "Pérez-Soto". */
const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?:[ '\-][A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*$/;
/** Empieza con letra; luego letras, números, punto, guion o guion bajo. */
const REGEX_USUARIO = /^[A-Za-z][A-Za-z0-9._-]{3,19}$/;
/** parte-local@dominio.extensión, solo caracteres habituales de un correo. */
const REGEX_CORREO = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
 
const TAMANO_MAX_FOTO = 2 * 1024 * 1024; // 2 MB
const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
 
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
  public esExito: boolean = false;
 
  /** Error de la foto (se calcula al elegir el archivo). '' si no hay error. */
  private errorFoto: string = '';
 
  /** Campos que el usuario ya tocó (para no mostrar errores antes de tiempo). */
  private tocados: Partial<Record<Campo, boolean>> = {};
  private intentoEnvio: boolean = false;
 
  constructor(private authService: AuthService) {}
 
  /** Marca un campo como tocado (se llama en (blur)). */
  public tocar(campo: Campo): void {
    this.tocados[campo] = true;
  }
 
  /** Mensaje de error de un campo, o '' si es válido o aún no corresponde mostrarlo. */
  public error(campo: Campo): string {
    if (!this.intentoEnvio && !this.tocados[campo]) {
      return '';
    }
    return this.validar(campo);
  }
 
  /** Valida un campo y devuelve el mensaje de error ('' si es válido). */
  private validar(campo: Campo): string {
    switch (campo) {
      case 'nombre':
        return this.validarNombre(this.nombreInput, 'El nombre');
      case 'apellido':
        return this.validarNombre(this.apellidoInput, 'El apellido');
      case 'usuario': {
        const v = this.usuarioInput.trim();
        if (!v) return 'El usuario es obligatorio.';
        if (!REGEX_USUARIO.test(v)) {
          return 'Usa de 4 a 20 caracteres: empieza con letra y solo letras, números, ".", "-" o "_" (sin espacios).';
        }
        return '';
      }
      case 'correo': {
        const v = this.correoInput.trim();
        if (!v) return 'El correo es obligatorio.';
        if (v.length > 100) return 'El correo no puede superar los 100 caracteres.';
        if (!REGEX_CORREO.test(v) || v.includes('..')) {
          return 'Ingresa un correo válido, por ejemplo: nombre@ejemplo.com.';
        }
        return '';
      }
      case 'password': {
        const v = this.passwordInput;
        if (!v) return 'La contraseña es obligatoria.';
        if (/\s/.test(v)) return 'La contraseña no puede tener espacios.';
        if (v.length < 8 || v.length > 64) return 'La contraseña debe tener entre 8 y 64 caracteres.';
        if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return 'La contraseña debe incluir al menos una letra y un número.';
        return '';
      }
      case 'foto':
        return this.errorFoto;
    }
  }
 
  private validarNombre(valor: string, etiqueta: string): string {
    const v = valor.trim();
    if (!v) return `${etiqueta} es obligatorio.`;
    if (v.length < 2 || v.length > 30) return `${etiqueta} debe tener entre 2 y 30 caracteres.`;
    if (!REGEX_NOMBRE.test(v)) return `${etiqueta} solo puede tener letras (sin números ni símbolos).`;
    return '';
  }
 
  /** Valida el archivo de la foto: debe ser JPG, PNG o WEBP y pesar hasta 2 MB. */
  public onFotoSeleccionada(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    this.errorFoto = '';
    this.tocados['foto'] = true;
 
    const archivo = input.files && input.files.length > 0 ? input.files[0] : null;
    if (!archivo) {
      return;
    }
    if (!TIPOS_FOTO.includes(archivo.type)) {
      this.errorFoto = 'La foto debe ser una imagen JPG, PNG o WEBP.';
    } else if (archivo.size > TAMANO_MAX_FOTO) {
      this.errorFoto = 'La foto no puede pesar más de 2 MB.';
    }
    if (this.errorFoto) {
      input.value = ''; // descarta el archivo inválido
    }
  }
 
  public registrarUsuario(): void {
    this.intentoEnvio = true;
    this.mostrarMensaje = false;
 
    const campos: Campo[] = ['nombre', 'apellido', 'usuario', 'correo', 'password', 'foto'];
    const hayErrores = campos.some(c => this.validar(c) !== '');
 
    if (hayErrores) {
      this.esExito = false;
      this.mensaje = 'Revisa los campos marcados antes de continuar.';
      this.mostrarMensaje = true;
      return;
    }
 
    const correo = this.correoInput.trim().toLowerCase();
    const creado = this.authService.registrarUsuario(
      `${this.nombreInput.trim()} ${this.apellidoInput.trim()}`,
      correo,
      this.passwordInput
    );
 
    this.esExito = creado;
    this.mensaje = creado
      ? `¡Cuenta creada con éxito! Inicia sesión con tu correo ${correo}.`
      : 'Ya existe una cuenta con ese correo.';
    this.mostrarMensaje = true;
  }
}
