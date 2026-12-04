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
  // La imagen no está en el modelo Usuario del grupo, por eso vive solo en esta vista
  public imagen: string = '';
  public imagenEditada: string = '';
  // Teléfono y dirección tampoco están en el modelo Usuario; se guardan solo en esta vista
  public telefono: string = '';
  public telefonoEditado: string = '';
  public direccion: string = '';
  public direccionEditada: string = '';
  public editando: boolean = false;
  private usuarioSubscription: Subscription = new Subscription();

  constructor(private perfilService: PerfilService) {}

  ngOnInit(): void {
    this.usuarioSubscription = this.perfilService
      .getUsuario$()
      .subscribe((usuario) => (this.usuario = usuario));
  }

  ngOnDestroy(): void {
    if (this.usuarioSubscription) this.usuarioSubscription.unsubscribe();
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
    this.editando = true;
  }

  public cancelar(): void {
    this.editando = false;
  }

  public guardar(): void {
    this.perfilService.actualizarUsuario(this.usuarioEditado);
    this.imagen = this.imagenEditada;
    this.telefono = this.telefonoEditado.trim();
    this.direccion = this.direccionEditada.trim();
    this.editando = false;
  }

  public elegirImagen(): void {
    this.inputImagen.nativeElement.click();
  }

  public cambiarImagen(evento: Event): void {
    const archivo = (evento.target as HTMLInputElement).files?.[0];
    if (!archivo) return;

    const lector = new FileReader();
    lector.onload = () => (this.imagenEditada = lector.result as string);
    lector.readAsDataURL(archivo);
  }
}