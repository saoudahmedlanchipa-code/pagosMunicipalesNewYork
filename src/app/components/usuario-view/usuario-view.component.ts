import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { Concepto, ItemCarrito, TipoConcepto } from '../../shared/models';
import { Noticia } from '../../shared/models/interfaces/noticia.interface';
import { NoticiasService } from '../../services/noticias.service';
import { SconceptosService } from '../../services/sconceptos.service';
import { CarruselNoticiasComponent } from '../carrusel-noticias/carrusel-noticias.component';

/** Etiqueta visible para cada tipo de concepto. */
const ETIQUETA_TIPO: Record<TipoConcepto, string> = {
  [TipoConcepto.CONTRIBUCION]: 'Contribución',
  [TipoConcepto.ASEO]: 'Aseo',
  [TipoConcepto.MULTA_TRANSITO]: 'Multa',
  [TipoConcepto.PATENTE]: 'Patente',
  [TipoConcepto.PERMISO]: 'Permiso',
  [TipoConcepto.OTRO]: 'Otro'
};

/** Los ítems del pago rápido usan ids desde aquí para no chocar con los de Deudas. */
const ID_BASE_PAGO_RAPIDO = 1000;

/** Conceptos más pagados, que aparecen en el pago rápido del inicio. */
const CONCEPTOS_POPULARES: Concepto[] = [
  {
    id: 'c-1', nombre: 'Contribuciones 2° semestre', tipo: TipoConcepto.CONTRIBUCION,
    descripcion: 'Impuesto territorial de tu propiedad, cuota de noviembre.',
    montoBase: 320, recargoPorcentaje: 0, descuentoPorcentaje: 0, activo: true
  },
  {
    id: 'c-2', nombre: 'Derechos de aseo', tipo: TipoConcepto.ASEO,
    descripcion: 'Retiro domiciliario de residuos, cobro anual.',
    montoBase: 85, recargoPorcentaje: 0, descuentoPorcentaje: 0, activo: true
  },
  {
    id: 'c-3', nombre: 'Permiso de circulación', tipo: TipoConcepto.PERMISO,
    descripcion: 'Renovación anual para vehículos particulares.',
    montoBase: 140, recargoPorcentaje: 0, descuentoPorcentaje: 0, activo: true
  },
  {
    id: 'c-4', nombre: 'Patente comercial', tipo: TipoConcepto.PATENTE,
    descripcion: 'Pago semestral para locales y servicios comerciales.',
    montoBase: 460, recargoPorcentaje: 0, descuentoPorcentaje: 0, activo: true
  },
  {
    id: 'c-5', nombre: 'Multa de estacionamiento', tipo: TipoConcepto.MULTA_TRANSITO,
    descripcion: 'Infracción por estacionar en zona prohibida.',
    montoBase: 65, recargoPorcentaje: 10, descuentoPorcentaje: 0, activo: true
  }
];

@Component({
  selector: 'app-usuario-view',
  templateUrl: './usuario-view.component.html',
  styleUrls: ['./usuario-view.component.css']
})
export class UsuarioViewComponent implements OnInit, OnDestroy {

  noticias: Noticia[] = [];
  eventos: Noticia[] = [];
  conceptos: Concepto[] = CONCEPTOS_POPULARES;

  /** Ids de los conceptos ya agregados al carrito en esta visita. */
  agregados = new Set<string>();

  @ViewChild(CarruselNoticiasComponent) carrusel?: CarruselNoticiasComponent;

  /** Pista desplazable que contiene las tarjetas de conceptos. */
  @ViewChild('pistaConceptos') pistaConceptos?: ElementRef<HTMLDivElement>;

  private suscripciones = new Subscription();

  constructor(
    private noticiasService: NoticiasService,
    private carritoservi: SconceptosService,
    private router: Router
  ) { }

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

  get cantidadCarrito(): number {
    return this.carritoservi.obtenerCarro().length;
  }

  etiquetaTipo(concepto: Concepto): string {
    return ETIQUETA_TIPO[concepto.tipo];
  }

  /** Monto final con recargo y descuento aplicados. */
  montoTotal(concepto: Concepto): number {
    const factor = 1 + (concepto.recargoPorcentaje - concepto.descuentoPorcentaje) / 100;
    return Math.round(concepto.montoBase * factor);
  }

  agregarAlCarrito(concepto: Concepto): void {
    if (this.agregados.has(concepto.id)) {
      return;
    }
    const item: ItemCarrito = {
      id: ID_BASE_PAGO_RAPIDO + this.conceptos.indexOf(concepto),
      nombre: concepto.nombre,
      precio: this.montoTotal(concepto),
      estado: concepto.recargoPorcentaje > 0 ? 'vencida' : 'vigente',
      nameC: this.etiquetaTipo(concepto)
    };
    this.carritoservi.agregarCarro(item);
    this.agregados.add(concepto.id);
  }

  irAlCarrito(): void {
    this.router.navigate(['/carrito']);
  }

  /** Desplaza el carrusel de conceptos un paso a la izquierda (-1) o derecha (1). */
  desplazarConceptos(direccion: number): void {
    this.pistaConceptos?.nativeElement.scrollBy({
      left: direccion * 320,
      behavior: 'smooth'
    });
  }

  /** Lleva el carrusel de noticias a una lámina concreta. */
  mostrarLamina(noticia: Noticia): void {
    this.carrusel?.seleccionar(this.noticias.indexOf(noticia));
  }
}
