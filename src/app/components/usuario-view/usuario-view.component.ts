import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';

import { Noticia } from '../../shared/models/interfaces/noticia.interface';
import { NoticiasService } from '../../services/noticias.service';
import { CarruselNoticiasComponent } from '../carrusel-noticias/carrusel-noticias.component';

@Component({
  selector: 'app-usuario-view',
  templateUrl: './usuario-view.component.html',
  styleUrls: ['./usuario-view.component.css']
})
export class UsuarioViewComponent implements OnInit, OnDestroy {

  noticias: Noticia[] = [];
  eventos: Noticia[] = [];

  @ViewChild(CarruselNoticiasComponent) carrusel?: CarruselNoticiasComponent;

  private suscripciones = new Subscription();

  constructor(private noticiasService: NoticiasService) { }

  ngOnInit(): void {
    this.suscripciones.add(
      this.noticiasService.listar().subscribe(noticias => this.noticias = noticias)
    );
    this.suscripciones.add(
      this.noticiasService.listarEventos().subscribe(eventos => this.eventos = eventos)
    );
  }

  ngOnDestroy(): void {
    this.suscripciones.unsubscribe();
  }

  /** Lleva el carrusel de noticias a una lámina concreta. */
  mostrarLamina(noticia: Noticia): void {
    this.carrusel?.seleccionar(this.noticias.indexOf(noticia));
  }
}
