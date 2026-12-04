import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgForm } from '@angular/forms';

import { AuthService } from '../../services/auth.service';
import { PagoService } from '../../services/pago.service';
import {
  EstadoPago,
  ItemCarrito,
  MetodoPago,
  NOMBRE_METODO_PAGO,
  Pago,
  RegistrarPagoDto
} from '../../shared/models';

import { CodigoDescuentoService } from '../../services/codigo-descuento.service';
import { CodigoDescto } from '../../shared/models/interfaces/codigo-descto.interface';

/**
 * HU-13 Realizar pagos.
 * Recibe los ítems y el total desde el carrito (@Input), valida los datos
 * de pago y avisa al carrito cuando el pago fue aprobado (@Output).
 */
@Component({
  selector: 'app-pago',
  templateUrl: './pago.component.html',
  styleUrls: ['./pago.component.css']
})
export class PagoComponent {

  @Input() items: ItemCarrito[] = [];
  @Input() total: number = 0;

  @Output() volver = new EventEmitter<void>();
  @Output() pagoExitoso = new EventEmitter<Pago>();

  // Para poder usar el enum y los nombres dentro del HTML
  EstadoPago = EstadoPago;
  metodos: MetodoPago[] = Object.values(MetodoPago);
  nombreMetodo = NOMBRE_METODO_PAGO;

  // Datos del formulario (two-way binding con [(ngModel)])
  datosPago = {
    metodo: MetodoPago.TARJETA_CREDITO,
    titular: '',
    numeroTarjeta: '',
    vencimiento: '',
    cvv: '',
    transferenciaConfirmada: false
  };

  estado: EstadoPago = EstadoPago.PENDIENTE;
  mensajeError: string = '';

  constructor(private pagoService: PagoService, private auth: AuthService, private codigoService: CodigoDescuentoService) { }

  codigoIngresado: string = '';
  codigoAplicado: CodigoDescto | undefined
  errorCodigo: boolean = false;

  aplicarCodigo(): void {
    const usuario = this.auth.getUsuarioActual();
    if (usuario === null) {
      return;
    }

    this.codigoAplicado = this.codigoService.validarCodigo(
      this.codigoIngresado,
      usuario.id
    );

    this.errorCodigo = this.codigoAplicado === undefined;
  }

  get montoDescuento(): number {
    if (this.codigoAplicado !== undefined) {
      return this.total * (this.codigoAplicado.porcentaje / 100);
    }
    return 0;
  }

  get totalConDescuento(): number {
    return this.total - this.montoDescuento;
  }

  get codigosDisponibles(): CodigoDescto[] {
  const usuario = this.auth.getUsuarioActual();

  if (usuario === null) {
    return [];
  }

  return this.codigoService.listarCodigosDisponibles(usuario.id);
}

  get textoBoton(): string {
    if (this.estado === EstadoPago.PROCESANDO) {
      return 'Procesando pago...';
    }
    if (this.estado === EstadoPago.RECHAZADO) {
      return 'Reintentar pago';
    }
    return 'Pagar $' + this.totalConDescuento;
  }

  esTarjeta(): boolean {
    return this.datosPago.metodo !== MetodoPago.TRANSFERENCIA;
  }

  pagar(formulario: NgForm): void {
    this.mensajeError = '';

    // Validaciones antes de enviar
    if (this.items.length === 0) {
      this.mensajeError = 'No hay deudas en el carrito para pagar.';
      return;
    }
    if (formulario.invalid) {
      formulario.control.markAllAsTouched();
      this.mensajeError = 'Revisa los campos marcados en rojo.';
      return;
    }
    if (this.esTarjeta() && this.tarjetaVencida()) {
      this.mensajeError = 'La tarjeta está vencida.';
      return;
    }

    const dto: RegistrarPagoDto = {
      usuarioId: this.auth.getUsuarioActual()?.id ?? 'invitado',
      deudaIds: this.items.map(item => String(item.id)),
      metodoPago: this.datosPago.metodo
    };

    if (this.codigoAplicado !== undefined) {
      this.codigoAplicado = this.codigoService.validarCodigo(
        this.codigoAplicado.codigo,
        dto.usuarioId
      );

      if (this.codigoAplicado === undefined) {
        this.errorCodigo = true;
        return;
      }
    }

    this.estado = EstadoPago.PROCESANDO;

    this.pagoService.procesarPago(dto, this.items, this.totalConDescuento, this.datosPago.numeroTarjeta)
      .subscribe({
        next: (pago: Pago) => {
          this.estado = EstadoPago.PAGADO;
          if(this.codigoAplicado !== undefined) {
            this.codigoService.utilizarCodigo(
              this.codigoAplicado.codigo,
              pago.usuarioId
            )
          }

          this.pagoExitoso.emit(pago);
        },
        error: (error: Error) => {
          this.estado = EstadoPago.RECHAZADO;
          this.mensajeError = error.message;
        }
      });
  }

  /** Al cambiar de método se limpia el error anterior. */
  cambiarMetodo(): void {
    this.mensajeError = '';
    if (this.estado === EstadoPago.RECHAZADO) {
      this.estado = EstadoPago.PENDIENTE;
    }
  }

  cancelar(): void {
    this.volver.emit();
  }

  /** Compara el MM/AA ingresado con el mes actual. */
  private tarjetaVencida(): boolean {
    const [mes, anio] = this.datosPago.vencimiento.split('/').map(Number);
    const hoy = new Date();
    const anioActual = hoy.getFullYear() % 100;
    const mesActual = hoy.getMonth() + 1;
    return anio < anioActual || (anio === anioActual && mes < mesActual);
  }
}
