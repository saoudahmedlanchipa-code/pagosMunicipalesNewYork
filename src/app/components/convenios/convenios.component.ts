import { Component, OnDestroy, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { Subscription } from 'rxjs';

import { AuthService } from '../../services/auth.service';
import { ConveniosService, REGLAS_CONVENIO } from '../../services/convenios.service';
import { DeudasService } from '../../services/deudas.service';
import {
  Condonacion,
  Convenio,
  CuotaSimulada,
  Deuda,
  ETIQUETAS_ESTADO_CONVENIO,
  ETIQUETAS_ESTADO_PAGO,
  ETIQUETAS_TIPO_CONDONACION,
  EstadoConvenio,
  EstadoPago,
  TipoCondonacion
} from '../../shared/models';
import { Usuario2 } from '../../shared/models/interfaces/usuario2';
import { hoyTexto, sumarMeses } from '../../shared/utils/fechas';

type Pestana = 'convenio' | 'condonacion' | 'registro';

interface PlanConvenio {
  pie: number | null;
  numeroCuotas: number;
  fechaPrimeraCuota: string;
}

interface FormularioCondonacion {
  deudaId: number | null;
  tipo: TipoCondonacion;
  motivo: string;
}

interface ResumenCiudadano {
  vencido: number;
  vigente: number;
  cuotasPendientes: number;
}

/**
 * Vista del Administrador: registrar convenios de pago en cuotas,
 * condonar deudas y revisar lo registrado.
 * Se puede llegar con ?usuario=..&deuda=..&accion=convenio|condonar desde Cobranza.
 */
@Component({
  selector: 'app-convenios',
  templateUrl: './convenios.component.html',
  styleUrls: ['./convenios.component.css']
})
export class ConveniosComponent implements OnInit, OnDestroy {

  ciudadanos: Usuario2[] = [];
  usuarioId: string = '';
  pestana: Pestana = 'convenio';

  convenios: Convenio[] = [];
  condonaciones: Condonacion[] = [];

  // Para usar enums y etiquetas en el HTML
  readonly EstadoPago = EstadoPago;
  readonly EstadoConvenio = EstadoConvenio;
  readonly TipoCondonacion = TipoCondonacion;
  readonly etiquetaEstado = ETIQUETAS_ESTADO_PAGO;
  readonly etiquetaConvenio = ETIQUETAS_ESTADO_CONVENIO;
  readonly etiquetaCondonacion = ETIQUETAS_TIPO_CONDONACION;
  readonly reglas = REGLAS_CONVENIO;
  readonly hoy = hoyTexto();
  readonly opcionesCuotas: number[] = Array.from(
    { length: REGLAS_CONVENIO.maxCuotas - REGLAS_CONVENIO.minCuotas + 1 },
    (_, i) => REGLAS_CONVENIO.minCuotas + i
  );

  // Nuevo convenio
  seleccionadas = new Set<number>();
  plan: PlanConvenio = this.planInicial();

  // Condonación
  condonacion: FormularioCondonacion = this.condonacionInicial();

  /** Convenio que espera confirmación para anularse. */
  idPorAnular: number | null = null;

  mensajeExito: string = '';
  mensajeError: string = '';

  private deudas: Deuda[] = [];
  private deudasPorId = new Map<number, Deuda>();
  private suscripciones = new Subscription();

  constructor(
    private auth: AuthService,
    private deudasService: DeudasService,
    private conveniosService: ConveniosService,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.ciudadanos = this.auth.listarCiudadanos();

    this.suscripciones.add(this.deudasService.todas$().subscribe(deudas => {
      this.deudas = deudas;
      this.deudasPorId = new Map(deudas.map(d => [d.id, d]));
    }));
    // Lo más reciente primero
    this.suscripciones.add(this.conveniosService.todos$().subscribe(lista => this.convenios = [...lista].reverse()));
    this.suscripciones.add(this.conveniosService.condonacionesRegistradas$().subscribe(lista => this.condonaciones = [...lista].reverse()));

    // Al llegar desde Cobranza, el ciudadano y la deuda vienen en la URL
    this.suscripciones.add(this.route.queryParamMap.subscribe(params => this.aplicarParametros(params)));
  }

  ngOnDestroy(): void {
    this.suscripciones.unsubscribe();
  }

  // ---------- Ciudadano y pestañas ----------

  cambiarCiudadano(usuarioId: string): void {
    this.usuarioId = usuarioId;
    this.seleccionadas = new Set();
    this.plan = this.planInicial();
    this.condonacion = this.condonacionInicial();
    this.idPorAnular = null;
    this.limpiarMensajes();
  }

  cambiarPestana(pestana: Pestana): void {
    this.pestana = pestana;
    this.idPorAnular = null;
    this.limpiarMensajes();
  }

  nombreCiudadano(usuarioId: string): string {
    return this.ciudadanos.find(c => c.id === usuarioId)?.nombre ?? usuarioId;
  }

  get resumen(): ResumenCiudadano {
    const deudas = this.deudasCiudadano;
    const sumar = (lista: Deuda[]) => lista.reduce((suma, d) => suma + d.precio, 0);
    return {
      vencido: sumar(deudas.filter(d => !d.esCuota && d.estado === EstadoPago.VENCIDO)),
      vigente: sumar(deudas.filter(d => !d.esCuota && d.estado === EstadoPago.VIGENTE)),
      cuotasPendientes: sumar(deudas.filter(d => d.esCuota && this.esCobrable(d)))
    };
  }

  // ---------- Nuevo convenio ----------

  /** Deudas que se pueden repactar: vigentes o vencidas y que no sean cuotas. La más antigua primero. */
  get deudasRepactables(): Deuda[] {
    return this.deudasCiudadano
      .filter(d => !d.esCuota && this.esCobrable(d))
      .sort((a, b) => a.fechaVencimiento.localeCompare(b.fechaVencimiento));
  }

  get deudasSeleccionadas(): Deuda[] {
    return this.deudasRepactables.filter(d => this.seleccionadas.has(d.id));
  }

  get todasSeleccionadas(): boolean {
    return this.deudasRepactables.length > 0 && this.deudasSeleccionadas.length === this.deudasRepactables.length;
  }

  get totalSeleccionado(): number {
    return this.deudasSeleccionadas.reduce((suma, d) => suma + d.precio, 0);
  }

  get pie(): number {
    return Number(this.plan.pie) || 0;
  }

  /** Validación de la selección en vivo: el botón se habilita solo si no hay problemas. */
  get problemaConvenio(): string | null {
    return this.conveniosService.validarConvenio(
      this.deudasSeleccionadas, this.pie, Number(this.plan.numeroCuotas), this.plan.fechaPrimeraCuota
    );
  }

  /** Simulación del plan de pago (se recalcula con cada cambio del formulario). */
  get simulacion(): CuotaSimulada[] {
    if (this.problemaConvenio) {
      return [];
    }
    return this.conveniosService.simular(
      this.totalSeleccionado, this.pie, Number(this.plan.numeroCuotas), this.plan.fechaPrimeraCuota
    );
  }

  get valorCuota(): number {
    return Math.floor((this.totalSeleccionado - this.pie) / Number(this.plan.numeroCuotas));
  }

  alternarSeleccion(deudaId: number): void {
    const nuevas = new Set(this.seleccionadas);
    if (nuevas.has(deudaId)) {
      nuevas.delete(deudaId);
    } else {
      nuevas.add(deudaId);
    }
    this.seleccionadas = nuevas;
    this.limpiarMensajes();
  }

  alternarTodas(): void {
    this.seleccionadas = this.todasSeleccionadas
      ? new Set()
      : new Set(this.deudasRepactables.map(d => d.id));
    this.limpiarMensajes();
  }

  crearConvenio(form: NgForm): void {
    this.limpiarMensajes();

    if (form.invalid) {
      form.control.markAllAsTouched();
      this.mensajeError = 'Revisa los campos marcados en rojo.';
      return;
    }

    try {
      const convenio = this.conveniosService.crearConvenio({
        usuarioId: this.usuarioId,
        deudaIds: [...this.seleccionadas],
        pie: this.pie,
        numeroCuotas: Number(this.plan.numeroCuotas),
        fechaPrimeraCuota: this.plan.fechaPrimeraCuota
      });

      this.seleccionadas = new Set();
      this.plan = this.planInicial();
      form.resetForm({ ...this.plan });

      const pie = convenio.pie > 0 ? `pie de $${convenio.pie} y ` : '';
      this.mensajeExito = `Convenio #${convenio.id} registrado para ${this.nombreCiudadano(convenio.usuarioId)}: ` +
        `${pie}${convenio.numeroCuotas} cuotas mensuales. Ya aparecen en "Mis deudas" del ciudadano.`;
    } catch (error) {
      this.mensajeError = (error as Error).message;
    }
  }

  // ---------- Condonación ----------

  get deudasCondonables(): Deuda[] {
    return this.deudasRepactables;
  }

  get deudaACondonar(): Deuda | undefined {
    const id = this.condonacion.deudaId;
    return id === null ? undefined : this.deudasPorId.get(id);
  }

  get montoACondonar(): number {
    const deuda = this.deudaACondonar;
    return deuda ? this.deudasService.montoCondonable(deuda, this.condonacion.tipo) : 0;
  }

  puedeCondonarRecargo(deuda: Deuda | undefined): boolean {
    return deuda !== undefined && this.deudasService.montoCondonable(deuda, TipoCondonacion.RECARGO) > 0;
  }

  elegirDeudaACondonar(deudaId: number | null): void {
    this.condonacion.deudaId = deudaId;
    // Si la nueva deuda no tiene recargo, la única opción posible es condonarla completa
    if (this.condonacion.tipo === TipoCondonacion.RECARGO && !this.puedeCondonarRecargo(this.deudaACondonar)) {
      this.condonacion.tipo = TipoCondonacion.TOTAL;
    }
    this.limpiarMensajes();
  }

  condonar(form: NgForm): void {
    this.limpiarMensajes();

    if (form.invalid || this.condonacion.deudaId === null) {
      form.control.markAllAsTouched();
      this.mensajeError = 'Revisa los campos marcados en rojo.';
      return;
    }

    try {
      const registro = this.conveniosService.condonar({
        deudaId: this.condonacion.deudaId,
        tipo: this.condonacion.tipo,
        motivo: this.condonacion.motivo
      });

      this.condonacion = this.condonacionInicial();
      form.resetForm({ ...this.condonacion });

      this.mensajeExito = `Se condonaron $${registro.montoCondonado} de "${registro.nombreDeuda}" ` +
        `(${this.etiquetaCondonacion[registro.tipo].toLowerCase()}).`;
    } catch (error) {
      this.mensajeError = (error as Error).message;
    }
  }

  // ---------- Registro ----------

  get conveniosVisibles(): Convenio[] {
    return this.usuarioId ? this.convenios.filter(c => c.usuarioId === this.usuarioId) : this.convenios;
  }

  get condonacionesVisibles(): Condonacion[] {
    return this.usuarioId ? this.condonaciones.filter(c => c.usuarioId === this.usuarioId) : this.condonaciones;
  }

  cuotasPagadas(convenio: Convenio): number {
    return convenio.cuotaIds.filter(id => this.deudasPorId.get(id)?.estado === EstadoPago.PAGADO).length;
  }

  progreso(convenio: Convenio): number {
    return convenio.cuotaIds.length === 0 ? 0 : Math.round(this.cuotasPagadas(convenio) / convenio.cuotaIds.length * 100);
  }

  saldoPendiente(convenio: Convenio): number {
    return convenio.cuotaIds
      .map(id => this.deudasPorId.get(id))
      .filter((d): d is Deuda => d !== undefined && this.esCobrable(d))
      .reduce((suma, d) => suma + d.precio, 0);
  }

  nombresDeudas(convenio: Convenio): string[] {
    return convenio.deudaIds.map(id => this.deudasPorId.get(id)?.nombre ?? `Deuda #${id}`);
  }

  pedirAnular(convenio: Convenio): void {
    this.limpiarMensajes();
    this.idPorAnular = convenio.id;
  }

  confirmarAnular(convenio: Convenio): void {
    this.idPorAnular = null;
    try {
      this.conveniosService.anularConvenio(convenio.id);
      this.mensajeExito = `Convenio #${convenio.id} anulado: sus deudas originales vuelven a cobrarse.`;
    } catch (error) {
      this.mensajeError = (error as Error).message;
    }
  }

  // ---------- Apoyo ----------

  private get deudasCiudadano(): Deuda[] {
    return this.deudas.filter(d => d.usuarioId === this.usuarioId);
  }

  private esCobrable(deuda: Deuda): boolean {
    return deuda.estado === EstadoPago.VIGENTE || deuda.estado === EstadoPago.VENCIDO;
  }

  private aplicarParametros(params: ParamMap): void {
    const usuario = params.get('usuario');
    if (!usuario || !this.ciudadanos.some(c => c.id === usuario)) {
      return;
    }
    this.cambiarCiudadano(usuario);

    const deuda = this.deudasPorId.get(Number(params.get('deuda')));
    if (!deuda || deuda.usuarioId !== usuario || deuda.esCuota || !this.esCobrable(deuda)) {
      return;
    }
    if (params.get('accion') === 'condonar') {
      this.pestana = 'condonacion';
      this.elegirDeudaACondonar(deuda.id);
    } else {
      this.pestana = 'convenio';
      this.seleccionadas = new Set([deuda.id]);
    }
  }

  private limpiarMensajes(): void {
    this.mensajeExito = '';
    this.mensajeError = '';
  }

  private planInicial(): PlanConvenio {
    return { pie: 0, numeroCuotas: 6, fechaPrimeraCuota: sumarMeses(hoyTexto(), 1) };
  }

  private condonacionInicial(): FormularioCondonacion {
    return { deudaId: null, tipo: TipoCondonacion.TOTAL, motivo: '' };
  }
}
