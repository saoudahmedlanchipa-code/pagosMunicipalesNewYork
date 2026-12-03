import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Subscription } from 'rxjs';

import { ConceptosService, Tarifa } from '../../services/conceptos.service';
import { DeudasService } from '../../services/deudas.service';
import {
  Concepto,
  CrearConceptoDto,
  ETIQUETAS_TIPO_CONCEPTO,
  EstadoPago,
  TipoConcepto
} from '../../shared/models';

/** Datos del formulario: los montos parten vacíos (null) hasta que el admin los escribe. */
interface FormularioConcepto {
  nombre: string;
  tipo: TipoConcepto | '';
  descripcion: string;
  montoBase: number | null;
  recargoPorcentaje: number | null;
  descuentoPorcentaje: number | null;
}

/** Cálculo en vivo de lo que pagaría el ciudadano con la tarifa del formulario. */
interface VistaPrevia {
  base: number;
  descuento: number;
  recargo: number;
  vigente: number;
  vencido: number;
}

/**
 * Vista del Administrador: crear y editar conceptos de cobro,
 * con su monto base, recargo por mora y descuento por pronto pago.
 */
@Component({
  selector: 'app-tarifas',
  templateUrl: './tarifas.component.html',
  styleUrls: ['./tarifas.component.css']
})
export class TarifasComponent implements OnInit, OnDestroy {

  @ViewChild('formConcepto') formConcepto?: NgForm;

  conceptos: Concepto[] = [];

  readonly tipos = Object.values(TipoConcepto) as TipoConcepto[];
  readonly etiquetaTipo = ETIQUETAS_TIPO_CONCEPTO;

  // Filtros del catálogo (two-way binding)
  textoBusqueda: string = '';
  tipoFiltro: TipoConcepto | '' = '';
  mostrarInactivos: boolean = false;

  // Formulario de crear / editar (two-way binding)
  formulario: FormularioConcepto = this.formularioVacio();
  idEditando: string | null = null;
  nombreEditando: string = '';

  /** Concepto que espera confirmación para desactivarse (confirmación en línea, sin confirm()). */
  idPorDesactivar: string | null = null;

  mensajeExito: string = '';
  mensajeError: string = '';
  mensajeCatalogo: string = '';

  /** Cuántas deudas se emitieron con cada concepto. */
  private deudasPorConcepto = new Map<string, number>();
  private suscripciones = new Subscription();

  constructor(
    private conceptosService: ConceptosService,
    private deudasService: DeudasService
  ) { }

  ngOnInit(): void {
    this.suscripciones.add(
      this.conceptosService.todos$().subscribe(conceptos => this.conceptos = conceptos)
    );
    this.suscripciones.add(
      this.deudasService.todas$().subscribe(deudas => {
        const conteo = new Map<string, number>();
        deudas.forEach(d => conteo.set(d.conceptoId, (conteo.get(d.conceptoId) ?? 0) + 1));
        this.deudasPorConcepto = conteo;
      })
    );
  }

  ngOnDestroy(): void {
    this.suscripciones.unsubscribe();
  }

  // ---------- Indicadores ----------

  get totalActivos(): number {
    return this.conceptos.filter(c => c.activo).length;
  }

  get totalInactivos(): number {
    return this.conceptos.length - this.totalActivos;
  }

  get totalConRecargo(): number {
    return this.conceptos.filter(c => c.activo && c.recargoPorcentaje > 0).length;
  }

  get totalConDescuento(): number {
    return this.conceptos.filter(c => c.activo && c.descuentoPorcentaje > 0).length;
  }

  // ---------- Catálogo ----------

  get conceptosFiltrados(): Concepto[] {
    const texto = this.textoBusqueda.trim().toLowerCase();
    return this.conceptos.filter(c =>
      (this.mostrarInactivos || c.activo) &&
      (this.tipoFiltro === '' || c.tipo === this.tipoFiltro) &&
      (texto === '' || c.nombre.toLowerCase().includes(texto) || c.descripcion.toLowerCase().includes(texto))
    );
  }

  cantidadDeudas(conceptoId: string): number {
    return this.deudasPorConcepto.get(conceptoId) ?? 0;
  }

  precioVigente(tarifa: Tarifa): number {
    return this.conceptosService.precioSegunEstado(tarifa, EstadoPago.VIGENTE);
  }

  precioVencido(tarifa: Tarifa): number {
    return this.conceptosService.precioSegunEstado(tarifa, EstadoPago.VENCIDO);
  }

  porId(_indice: number, concepto: Concepto): string {
    return concepto.id;
  }

  // ---------- Formulario ----------

  get vistaPrevia(): VistaPrevia | null {
    const base = Number(this.formulario.montoBase);
    if (!(base > 0)) {
      return null;
    }
    const tarifa: Tarifa = {
      montoBase: base,
      recargoPorcentaje: Number(this.formulario.recargoPorcentaje) || 0,
      descuentoPorcentaje: Number(this.formulario.descuentoPorcentaje) || 0
    };
    return {
      base,
      descuento: tarifa.descuentoPorcentaje,
      recargo: tarifa.recargoPorcentaje,
      vigente: this.precioVigente(tarifa),
      vencido: this.precioVencido(tarifa)
    };
  }

  guardar(form: NgForm): void {
    this.limpiarMensajes();

    if (form.invalid) {
      form.control.markAllAsTouched();
      this.mensajeError = 'Revisa los campos marcados en rojo.';
      return;
    }

    const dto: CrearConceptoDto = {
      nombre: this.formulario.nombre,
      tipo: this.formulario.tipo as TipoConcepto,
      descripcion: this.formulario.descripcion,
      montoBase: this.formulario.montoBase ?? 0,
      recargoPorcentaje: this.formulario.recargoPorcentaje ?? 0,
      descuentoPorcentaje: this.formulario.descuentoPorcentaje ?? 0
    };

    try {
      const editando = this.idEditando !== null;
      const concepto = this.idEditando === null
        ? this.conceptosService.crearConcepto(dto)
        : this.conceptosService.actualizarConcepto(this.idEditando, dto);

      this.cancelarEdicion();

      // El mensaje va después del reset para que no se borre
      this.mensajeExito = editando
        ? `Se guardaron los cambios de "${concepto.nombre}". Las deudas ya emitidas mantienen su monto.`
        : `Se creó "${concepto.nombre}". Ya se puede asignar desde Asignar Deudas.`;
    } catch (error) {
      this.mensajeError = (error as Error).message;
    }
  }

  editar(concepto: Concepto): void {
    this.limpiarMensajes();
    this.idPorDesactivar = null;
    this.idEditando = concepto.id;
    this.nombreEditando = concepto.nombre;
    this.formulario = {
      nombre: concepto.nombre,
      tipo: concepto.tipo,
      descripcion: concepto.descripcion,
      montoBase: concepto.montoBase,
      recargoPorcentaje: concepto.recargoPorcentaje,
      descuentoPorcentaje: concepto.descuentoPorcentaje
    };
    this.formConcepto?.resetForm({ ...this.formulario });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  descartar(): void {
    this.limpiarMensajes();
    this.cancelarEdicion();
  }

  // ---------- Activar / desactivar ----------

  pedirDesactivar(concepto: Concepto): void {
    this.mensajeCatalogo = '';
    this.idPorDesactivar = concepto.id;
  }

  confirmarDesactivar(concepto: Concepto): void {
    this.conceptosService.cambiarActivo(concepto.id, false);
    this.idPorDesactivar = null;
    this.mensajeCatalogo = `"${concepto.nombre}" quedó inactivo: ya no aparece en Asignar Deudas, ` +
      `pero sus ${this.cantidadDeudas(concepto.id)} deuda(s) emitidas se siguen cobrando.`;
  }

  activar(concepto: Concepto): void {
    this.conceptosService.cambiarActivo(concepto.id, true);
    this.mensajeCatalogo = `"${concepto.nombre}" vuelve a estar disponible para asignar.`;
  }

  private cancelarEdicion(): void {
    this.idEditando = null;
    this.nombreEditando = '';
    this.formulario = this.formularioVacio();
    this.formConcepto?.resetForm({ ...this.formulario });
  }

  private limpiarMensajes(): void {
    this.mensajeExito = '';
    this.mensajeError = '';
    this.mensajeCatalogo = '';
  }

  private formularioVacio(): FormularioConcepto {
    return {
      nombre: '',
      tipo: '',
      descripcion: '',
      montoBase: null,
      recargoPorcentaje: 0,
      descuentoPorcentaje: 0
    };
  }
}
