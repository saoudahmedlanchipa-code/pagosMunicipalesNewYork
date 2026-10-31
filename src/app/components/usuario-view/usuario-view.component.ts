import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';

import { Noticia } from '../../shared/models/interfaces/noticia.interface';
import { NoticiasService } from '../../services/noticias.service';
import { CarruselNoticiasComponent } from '../carrusel-noticias/carrusel-noticias.component';

interface PortalService {
  nombre: string;
  descripcion: string;
  ruta?: string;  // sin ruta = el sistema aún no está construido
} 
@Component({
  selector: 'app-usuario-view',
  templateUrl: './usuario-view.component.html',
  styleUrls: ['./usuario-view.component.css']
})



export class UsuarioViewComponent implements OnInit, OnDestroy {

  noticias: Noticia[] = [];
  eventos: Noticia[] = [];

  readonly portalServices: PortalService[] = [
    {
      nombre: 'Espacios Públicos',
      descripcion: 'Reserva canchas, salones comunitarios, plazas y más espacios de la ciudad.',
    },
    {
      nombre: 'Permisos y patentes',
      descripcion: 'Solicita y renueva permisos y patentes municipales.'
    },
    {
      nombre: 'Pagos municipales',
      descripcion: 'Paga contribuciones y derechos de aseo en línea.',
      ruta: '/deudas'
    },
    {
      nombre: 'Reclamos',
      descripcion: 'Reporta problemas en tu barrio y haz seguimiento a tus casos.'
    },
    {
      nombre: 'Biblioteca y cultura',
      descripcion: 'Catálogo bibliotecario, talleres y agenda cultural.'
    }
  ];
  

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


