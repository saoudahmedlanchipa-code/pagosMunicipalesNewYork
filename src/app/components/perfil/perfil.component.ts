import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';

import { PerfilService } from 'src/app/services/perfil.service';
import { RolUsuario, Usuario } from 'src/app/shared/models';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.component.html',
  styleUrls: ['./perfil.component.css'],
})
export class PerfilComponent implements OnInit, OnDestroy {
  @ViewChild('inputImagen') inputImagen!: ElementRef<HTMLInputElement>;

  public usuario!: Usuario;
  public usuarioEditado!: Usuario;
  // Imagen, teléfono y dirección no están en el modelo Usuario del grupo.
  // Se guardan en el PerfilService para que no se pierdan al salir de esta vista.
  public imagen: string = '';
  public imagenEditada: string = '';
  public telefono: string = '';
  public telefonoEditado: string = '';
  public direccion: string = '';
  public direccionEditada: string = '';
  public editando: boolean = false;
  // HU-06: mensaje que muestra <app-notificacion> al guardar
  public mensajeExito: string = '';
  private usuarioSubscription: Subscription = new Subscription();
  private datosSubscription: Subscription = new Subscription();

  constructor(private perfilService: PerfilService) {}

  ngOnInit(): void {
    this.usuarioSubscription = this.perfilService
      .getUsuario$()
      .subscribe((usuario) => (this.usuario = usuario));

    this.datosSubscription = this.perfilService
      .getDatosPerfil$()
      .subscribe((datos) => {
        this.imagen = datos.imagen;
        this.telefono = datos.telefono;
        this.direccion = datos.direccion;
      });
  }

  ngOnDestroy(): void {
    if (this.usuarioSubscription) this.usuarioSubscription.unsubscribe();
    if (this.datosSubscription) this.datosSubscription.unsubscribe();
  }

  /** Iniciales del nombre y apellido para el avatar sin imagen. */
  public get iniciales(): string {
    const n = this.usuario?.nombre?.charAt(0) ?? '';
    const a = this.usuario?.apellido?.charAt(0) ?? '';
    return (n + a).toUpperCase() || '?';
  }

  public get nombreRol(): string {
    return this.usuario?.rol === RolUsuario.ADMINISTRADOR ? 'Administrador' : 'Ciudadano';
  }

  public editar(): void {
    // Copias para no cambiar los datos reales hasta que se guarde
    this.usuarioEditado = { ...this.usuario };
    this.imagenEditada = this.imagen;
    this.telefonoEditado = this.telefono;
    this.direccionEditada = this.direccion;
    this.mensajeExito = '';
    this.editando = true;
  }

  public cancelar(): void {
    this.editando = false;
  }

  public guardar(): void {
    this.perfilService.actualizarUsuario(this.usuarioEditado);
    // El servicio avisa a esta vista y al navbar (los dos están suscritos)
    this.perfilService.actualizarDatosPerfil({
      imagen: this.imagenEditada,
      telefono: this.telefonoEditado.trim(),
      direccion: this.direccionEditada.trim(),
    });
    this.editando = false;
    this.mensajeExito = 'Tus datos se guardaron correctamente.';
  }

  public elegirImagen(): void {
    this.inputImagen.nativeElement.click();
  }

  public cambiarImagen(evento: Event): void {
    const archivo = (evento.target as HTMLInputElement).files?.[0];
    if (!archivo) return;

    const lector = new FileReader();
    lector.onload = () => this.achicarImagen(lector.result as string);
    lector.readAsDataURL(archivo);
  }

  /**
   * Deja la foto en 256 px como máximo antes de guardarla.
   * Una foto del celular pesa varios MB y no cabría en el localStorage.
   */
  private achicarImagen(original: string): void {
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, 256 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * escala);
      canvas.height = Math.round(img.height * escala);
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
      this.imagenEditada = canvas.toDataURL('image/jpeg', 0.85);
    };
    img.src = original;
  }
}