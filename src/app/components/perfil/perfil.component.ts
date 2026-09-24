import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';

import { PerfilService } from 'src/app/services/perfil.service';
import { Usuario } from 'src/app/shared/models';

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

  public editar(): void {
    // Copias para no cambiar los datos reales hasta que se guarde
    this.usuarioEditado = { ...this.usuario };
    this.imagenEditada = this.imagen;
    this.editando = true;
  }

  public cancelar(): void {
    this.editando = false;
  }

  public guardar(): void {
    this.perfilService.actualizarUsuario(this.usuarioEditado);
    this.imagen = this.imagenEditada;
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