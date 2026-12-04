import { Component, OnDestroy, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Subscription } from 'rxjs';

import { AuthService } from '../../services/auth.service';
import { ConceptosService } from '../../services/conceptos.service';
import { DeudasService } from '../../services/deudas.service';
import {
  AsignarDeudaDto,
  Concepto,
  Deuda,
  ETIQUETAS_ESTADO_PAGO,
  ETIQUETAS_TIPO_CONCEPTO,
  EstadoPago
} from '../../shared/models';
import { Usuario2 } from '../../shared/models/interfaces/usuario2';

/**
 * Vista del Administrador: asignar una deuda (concepto del catálogo)
 * a un ciudadano y ver las deudas que ese ciudadano ya tiene.
 */
@Component({
  selector: 'app-asignar-deudas',
  templateUrl: './asignar-deudas.component.html',
  styleUrls: ['./asignar-deudas.component.css']
})
export class AsignarDeudasComponent implements OnInit, OnDestroy {

  ciudadanos: Usuario2[] = [];
  conceptos: Concepto[] = [];
  deudasCiudadano: Deuda[] = [];

  // Para mostrar los nombres legibles en el HTML
  etiquetaTipo = ETIQUETAS_TIPO_CONCEPTO;
  etiquetaEstado = ETIQUETAS_ESTADO_PAGO;

  // Datos del formulario (two-way binding)
  formulario = {
    usuarioId: '',
    conceptoId: '',
    fechaVencimiento: ''
  };

  mensajeExito: string = '';
  mensajeError: string = '';

  private suscripcion?: Subscription;

  constructor(
    private auth: AuthService,
    private conceptosService: ConceptosService,
    private deudasService: DeudasService
  ) { }

  ngOnInit(): void {
    this.ciudadanos = this.auth.listarCiudadanos();
    this.conceptos = this.conceptosService.listar();
  }

  ngOnDestroy(): void {
    this.suscripcion?.unsubscribe();
  }

  get conceptoSeleccionado(): Concepto | undefined {
    return this.conceptosService.buscarPorId(this.formulario.conceptoId);
  }

  /** Si la fecha ya pasó, la deuda nace vencida y se cobra con recargo (si no, con descuento). */
  get montoCalculado(): number {
    const concepto = this.conceptoSeleccionado;
    if (!concepto) {
      return 0;
    }
    const estado = this.formulario.fechaVencimiento
      ? this.deudasService.estadoSegunFecha(this.formulario.fechaVencimiento)
      : EstadoPago.VIGENTE;
    return this.conceptosService.calcularMonto(concepto, estado);
  }

  get estadoInicial(): string {
    if (!this.formulario.fechaVencimiento) {
      return '';
    }
    return this.etiquetaEstado[this.deudasService.estadoSegunFecha(this.formulario.fechaVencimiento)];
  }

  get totalCiudadano(): number {
    return this.deudasCiudadano.reduce((suma, deuda) => suma + deuda.precio, 0);
  }

  /** Al elegir un ciudadano se cargan sus deudas (Observable del servicio). */
  cambiarCiudadano(): void {
    this.mensajeExito = '';
    this.suscripcion?.unsubscribe();
    this.deudasCiudadano = [];

    if (!this.formulario.usuarioId) {
      return;
    }
    this.suscripcion = this.deudasService
      .deudasDeUsuario$(this.formulario.usuarioId)
      .subscribe(deudas => this.deudasCiudadano = deudas);
  }

  nombreCiudadano(usuarioId: string): string {
    return this.ciudadanos.find(c => c.id === usuarioId)?.nombre ?? '';
  }

  asignar(form: NgForm): void {
    this.mensajeExito = '';
    this.mensajeError = '';

    if (form.invalid) {
      form.control.markAllAsTouched();
      this.mensajeError = 'Completa los campos marcados en rojo.';
      return;
    }

    const dto: AsignarDeudaDto = {
      usuarioId: this.formulario.usuarioId,
      conceptoId: this.formulario.conceptoId,
      fechaVencimiento: this.formulario.fechaVencimiento
    };

    try {
      const deuda = this.deudasService.asignarDeuda(dto);

      // Se limpia el concepto y la fecha, pero se mantiene el ciudadano elegido
      this.formulario.conceptoId = '';
      this.formulario.fechaVencimiento = '';
      form.resetForm({ ...this.formulario });

      // El mensaje va después del reset (el reset dispara cambiarCiudadano)
      this.mensajeExito = `Se asignó "${deuda.nombre}" por $${deuda.precio} a ${this.nombreCiudadano(deuda.usuarioId)}.`;
    } catch (error) {
      this.mensajeError = (error as Error).message;
    }
  }
}
