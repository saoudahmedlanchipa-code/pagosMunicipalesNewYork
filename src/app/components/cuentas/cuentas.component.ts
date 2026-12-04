import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Subscription } from 'rxjs';

import { AuthService } from '../../services/auth.service';
import { DeudasService } from '../../services/deudas.service';
import { EstadoPago, GuardarCuentaDto } from '../../shared/models';
import { Rol, Usuario2 } from '../../shared/models/interfaces/usuario2';
import { validarClave, validarCorreo, validarNombreCompleto } from '../../shared/utils/validar-cuenta';

/** Lo que un ciudadano todavía debe. */
interface DeudaPendiente {
  monto: number;
  cantidad: number;
  /** Deudas repactadas en un convenio que sigue vigente. */
  enConvenio: number;
}

const SIN_DEUDA: DeudaPendiente = { monto: 0, cantidad: 0, enConvenio: 0 };

/**
 * Vista del Administrador: crear, editar y eliminar cuentas de ciudadanos y administradores.
 * Reglas:
 * - no se puede eliminar la propia cuenta ni dejar el sistema sin Administrador,
 * - no se elimina a un ciudadano con deudas por pagar (sus deudas quedarían sin dueño),
 * - un ciudadano con deudas por pagar no puede pasar a ser Administrador.
 */
@Component({
  selector: 'app-cuentas',
  templateUrl: './cuentas.component.html',
  styleUrls: ['./cuentas.component.css']
})
export class CuentasComponent implements OnInit, OnDestroy {

  @ViewChild('formCuenta') formCuenta?: NgForm;

  cuentas: Usuario2[] = [];
  readonly roles: Rol[] = ['Ciudadano', 'Administrador'];

  // Filtros de la tabla (two-way binding)
  textoBusqueda: string = '';
  rolFiltro: Rol | '' = '';

  // Formulario de crear / editar (two-way binding)
  nombre: string = '';
  correo: string = '';
  rol: Rol = 'Ciudadano';
  clave: string = '';
  mostrarClave: boolean = false;
  /** Se intentó guardar: se muestran todos los errores, aunque el campo no se haya tocado. */
  intentoGuardar: boolean = false;
  idEditando: string | null = null;

  /** Cuenta que espera confirmación para eliminarse (confirmación en línea, sin confirm()). */
  idPorEliminar: string | null = null;

  mensajeExito: string = '';
  mensajeError: string = '';
  mensajeTabla: string = '';
  errorTabla: string = '';

  private deudasPorUsuario = new Map<string, DeudaPendiente>();
  private suscripcion?: Subscription;

  constructor(
    private auth: AuthService,
    private deudasService: DeudasService
  ) { }

  ngOnInit(): void {
    this.recargar();
    this.suscripcion = this.deudasService.todas$().subscribe(deudas => {
      const mapa = new Map<string, DeudaPendiente>();
      deudas.forEach(d => {
        const actual = mapa.get(d.usuarioId) ?? { ...SIN_DEUDA };
        if (d.estado === EstadoPago.VIGENTE || d.estado === EstadoPago.VENCIDO) {
          actual.monto += d.precio;
          actual.cantidad++;
        } else if (d.estado === EstadoPago.EN_CONVENIO) {
          actual.enConvenio++;
        }
        mapa.set(d.usuarioId, actual);
      });
      this.deudasPorUsuario = mapa;
    });
  }

  ngOnDestroy(): void {
    this.suscripcion?.unsubscribe();
  }

  // ---------- Indicadores ----------

  get totalCiudadanos(): number {
    return this.cuentas.filter(c => c.rol === 'Ciudadano').length;
  }

  get totalAdministradores(): number {
    return this.cuentas.filter(c => c.rol === 'Administrador').length;
  }

  get ciudadanosConDeuda(): number {
    return this.cuentas.filter(c => c.rol === 'Ciudadano' && this.deudaDe(c).cantidad > 0).length;
  }

  // ---------- Tabla ----------

  get cuentasFiltradas(): Usuario2[] {
    const texto = this.textoBusqueda.trim().toLowerCase();
    return this.cuentas.filter(c =>
      (this.rolFiltro === '' || c.rol === this.rolFiltro) &&
      (texto === '' ||
        c.nombre.toLowerCase().includes(texto) ||
        c.correo.toLowerCase().includes(texto) ||
        c.id.toLowerCase().includes(texto))
    );
  }

  get hayFiltros(): boolean {
    return this.textoBusqueda !== '' || this.rolFiltro !== '';
  }

  limpiarFiltros(): void {
    this.textoBusqueda = '';
    this.rolFiltro = '';
  }

  esCuentaPropia(cuenta: Usuario2): boolean {
    return cuenta.id === this.auth.getUsuarioActual()?.id;
  }

  deudaDe(cuenta: Usuario2): DeudaPendiente {
    return this.deudasPorUsuario.get(cuenta.id) ?? SIN_DEUDA;
  }

  /** Por qué no se puede eliminar una cuenta, o null si se puede. */
  motivoNoEliminar(cuenta: Usuario2): string | null {
    if (this.esCuentaPropia(cuenta)) {
      return 'Es tu propia cuenta.';
    }
    if (cuenta.rol === 'Administrador' && this.totalAdministradores === 1) {
      return 'Es el único Administrador.';
    }
    const deuda = this.deudaDe(cuenta);
    if (deuda.cantidad > 0) {
      return `Tiene ${this.plural(deuda.cantidad, 'deuda', 'deudas')} por pagar.`;
    }
    if (deuda.enConvenio > 0) {
      return 'Tiene un convenio de pago vigente.';
    }
    return null;
  }

  porId(_indice: number, cuenta: Usuario2): string {
    return cuenta.id;
  }

  // ---------- Formulario ----------

  get errorNombre(): string {
    return validarNombreCompleto(this.nombre);
  }

  get errorCorreo(): string {
    const error = validarCorreo(this.correo);
    if (error) {
      return error;
    }
    return this.auth.correoEnUso(this.correo, this.idEditando ?? undefined) ? 'Ya existe una cuenta con ese correo.' : '';
  }

  /** Al crear la contraseña es obligatoria; al editar, vacía significa "mantener la actual". */
  get errorClave(): string {
    if (this.idEditando !== null && this.clave === '') {
      return '';
    }
    return validarClave(this.clave);
  }

  get cuentaEditando(): Usuario2 | undefined {
    return this.cuentas.find(c => c.id === this.idEditando);
  }

  get editandoCuentaPropia(): boolean {
    return this.idEditando !== null && this.idEditando === this.auth.getUsuarioActual()?.id;
  }

  /** Muestra el error de un campo si ya se tocó o si se intentó guardar. */
  mostrarError(tocado: boolean | null, error: string): boolean {
    return error !== '' && (this.intentoGuardar || tocado === true);
  }

  guardar(): void {
    this.limpiarMensajes();
    this.intentoGuardar = true;

    if (this.errorNombre || this.errorCorreo || this.errorClave) {
      this.mensajeError = 'Revisa los campos marcados en rojo.';
      return;
    }

    const dto: GuardarCuentaDto = {
      nombre: this.nombre.trim(),
      correo: this.correo.trim().toLowerCase(),
      rol: this.rol,
      clave: this.clave
    };

    try {
      if (this.idEditando === null) {
        const creada = this.auth.crearCuenta(dto);
        this.reiniciarFormulario();
        this.mensajeExito = `Se creó la cuenta de ${creada.nombre} (${creada.rol}). ` +
          `Ya puede iniciar sesión con ${creada.correo}.`;
      } else {
        const original = this.cuentas.find(c => c.id === this.idEditando);
        if (original?.rol === 'Ciudadano' && dto.rol === 'Administrador' && this.deudaDe(original).cantidad > 0) {
          throw new Error(`${original.nombre} tiene deudas por pagar: no puede pasar a ser Administrador.`);
        }
        const editada = this.auth.actualizarCuenta(this.idEditando, dto);
        this.reiniciarFormulario();
        this.mensajeExito = `Se guardaron los cambios de ${editada.nombre}.` +
          (dto.clave ? ' Su contraseña cambió.' : '');
      }
      this.recargar();
    } catch (error) {
      this.mensajeError = (error as Error).message;
    }
  }

  editar(cuenta: Usuario2): void {
    this.limpiarMensajes();
    this.idPorEliminar = null;
    this.reiniciarFormulario(cuenta);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  descartar(): void {
    this.limpiarMensajes();
    this.reiniciarFormulario();
  }

  // ---------- Eliminar ----------

  pedirEliminar(cuenta: Usuario2): void {
    this.limpiarMensajes();
    this.idPorEliminar = cuenta.id;
  }

  confirmarEliminar(cuenta: Usuario2): void {
    this.idPorEliminar = null;
    const motivo = this.motivoNoEliminar(cuenta);
    if (motivo) {
      this.errorTabla = `No se puede eliminar la cuenta de ${cuenta.nombre}: ${motivo}`;
      return;
    }
    try {
      this.auth.eliminarCuenta(cuenta.id);
      if (this.idEditando === cuenta.id) {
        this.reiniciarFormulario();
      }
      this.recargar();
      this.mensajeTabla = `Se eliminó la cuenta de ${cuenta.nombre} (${cuenta.correo}).`;
    } catch (error) {
      this.errorTabla = (error as Error).message;
    }
  }

  plural(cantidad: number, singular: string, plural: string): string {
    return `${cantidad} ${cantidad === 1 ? singular : plural}`;
  }

  // ---------- Apoyo ----------

  /** Administradores primero; después, por nombre. */
  private recargar(): void {
    this.cuentas = this.auth.listarCuentas().sort((a, b) =>
      (a.rol === b.rol ? 0 : a.rol === 'Administrador' ? -1 : 1) || a.nombre.localeCompare(b.nombre)
    );
  }

  /**
   * Deja el formulario vacío (cuenta nueva) o con los datos de la cuenta a editar.
   * resetForm recibe los mismos valores para que la vista y el modelo no queden distintos.
   */
  private reiniciarFormulario(cuenta?: Usuario2): void {
    this.idEditando = cuenta?.id ?? null;
    this.nombre = cuenta?.nombre ?? '';
    this.correo = cuenta?.correo ?? '';
    this.rol = cuenta?.rol ?? 'Ciudadano';
    this.clave = '';
    this.mostrarClave = false;
    this.intentoGuardar = false;
    this.formCuenta?.resetForm({ nombre: this.nombre, correo: this.correo, rol: this.rol, clave: '' });
  }

  private limpiarMensajes(): void {
    this.mensajeExito = '';
    this.mensajeError = '';
    this.mensajeTabla = '';
    this.errorTabla = '';
  }
}
