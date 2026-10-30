import {
  Component, ElementRef, Input, OnDestroy, OnInit, ViewChild
} from '@angular/core';

import { Noticia } from '../../shared/models/interfaces/noticia.interface';

@Component({
  selector: 'app-carrusel-noticias',
  templateUrl: './carrusel-noticias.component.html',
  styleUrls: ['./carrusel-noticias.component.css']
})
export class CarruselNoticiasComponent implements OnInit, OnDestroy {

  /** Láminas entregadas por la página padre. */
  @Input() noticias: Noticia[] = [];

  /** Intervalo de avance automático en milisegundos. */
  @Input() intervaloMs = 6000;

  /** Referencia directa a la pista que se desplaza. */
  @ViewChild('pista') pista?: ElementRef<HTMLDivElement>;

  indiceActual = 0;
  private temporizador?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.reiniciar();
  }

  ngOnDestroy(): void {
    clearInterval(this.temporizador);
  }

  irA(indice: number): void {
    if (this.noticias.length === 0) {
      return;
    }
    this.indiceActual = (indice + this.noticias.length) % this.noticias.length;
    const el = this.pista?.nativeElement;
    if (el) {
      el.style.transform = `translateX(-${this.indiceActual * 100}%)`;
    }
  }

  siguiente(): void {
    this.irA(this.indiceActual + 1);
    this.reiniciar();
  }

  anterior(): void {
    this.irA(this.indiceActual - 1);
    this.reiniciar();
  }

  seleccionar(indice: number): void {
    this.irA(indice);
    this.reiniciar();
  }

  pausar(): void {
    clearInterval(this.temporizador);
  }

  reanudar(): void {
    this.reiniciar();
  }

  private reiniciar(): void {
    clearInterval(this.temporizador);
    this.temporizador = setInterval(() => this.irA(this.indiceActual + 1), this.intervaloMs);
  }
}
