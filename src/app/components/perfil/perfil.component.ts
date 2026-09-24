import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';

import { IPerfil } from 'src/app/interfaces/perfil.interface';
import { PerfilService } from 'src/app/services/perfil.service';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.component.html',
  styleUrls: ['./perfil.component.css'],
})
export class PerfilComponent implements OnInit, OnDestroy {
  @ViewChild('inputImagen') inputImagen!: ElementRef<HTMLInputElement>;

  public perfil: IPerfil = { nombre: '', correo: '', imagen: '' };
  public perfilEditado: IPerfil = { nombre: '', correo: '', imagen: '' };
  public editando: boolean = false;
  private perfilSubscription: Subscription = new Subscription();

  constructor(private perfilService: PerfilService) {}

  ngOnInit(): void {
    this.perfilSubscription = this.perfilService
      .getPerfil$()
      .subscribe((perfil) => (this.perfil = perfil));
  }

  ngOnDestroy(): void {
    if (this.perfilSubscription) this.perfilSubscription.unsubscribe();
  }

  public editar(): void {
    // Copia para no cambiar el perfil real hasta que se guarde
    this.perfilEditado = { ...this.perfil };
    this.editando = true;
  }

  public cancelar(): void {
    this.editando = false;
  }

  public guardar(): void {
    this.perfilService.actualizarPerfil(this.perfilEditado);
    this.editando = false;
  }

  public elegirImagen(): void {
    this.inputImagen.nativeElement.click();
  }

  public cambiarImagen(evento: Event): void {
    const archivo = (evento.target as HTMLInputElement).files?.[0];
    if (!archivo) return;

    const lector = new FileReader();
    lector.onload = () => (this.perfilEditado.imagen = lector.result as string);
    lector.readAsDataURL(archivo);
  }
}