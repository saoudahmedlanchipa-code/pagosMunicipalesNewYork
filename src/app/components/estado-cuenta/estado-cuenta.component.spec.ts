import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { ConveniosService } from '../../services/convenios.service';
import { DeudasService } from '../../services/deudas.service';
import { Deuda, EstadoPago, MetodoPago, Pago } from '../../shared/models';
import { MontoPipe } from '../../shared/pipes/monto.pipe';
import { hoyTexto, sumarMeses } from '../../shared/utils/fechas';
import { EstadoCuentaComponent } from './estado-cuenta.component';
import { NotificacionComponent } from '../notificacion/notificacion.component';

/**
 * Estado de cuenta del Administrador.
 * Usa las deudas de ejemplo de DeudasService (ciudadanos u1 y u2), partiendo
 * cada prueba con el localStorage vacío.
 */
describe('EstadoCuentaComponent', () => {
  let fixture: ComponentFixture<EstadoCuentaComponent>;
  let component: EstadoCuentaComponent;

  const esCobrable = (d: Deuda) => d.estado === EstadoPago.VIGENTE || d.estado === EstadoPago.VENCIDO;

  function deudasDe(usuarioId: string): Deuda[] {
    let lista: Deuda[] = [];
    TestBed.inject(DeudasService).deudasDeUsuario$(usuarioId).subscribe(d => lista = d).unsubscribe();
    return lista;
  }

  /** Abre la vista como si se navegara a /admin/estado-cuenta[?usuario=...]. */
  async function abrir(usuarioId?: string): Promise<void> {
    await TestBed.inject(Router).navigateByUrl(usuarioId ? `/?usuario=${usuarioId}` : '/');
    fixture = TestBed.createComponent(EstadoCuentaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      declarations: [EstadoCuentaComponent, MontoPipe, NotificacionComponent],
      imports: [FormsModule, RouterTestingModule.withRoutes([])]
    }).compileComponents();
  });

  afterEach(() => localStorage.clear());

  it('sin ciudadano elegido muestra la lista de todas las cuentas', async () => {
    await abrir();

    expect(component.cuenta).toBeNull();
    expect(component.cuentas.map(c => c.ciudadano.id).sort()).toEqual(['u1', 'u2']);
    expect(fixture.nativeElement.textContent).toContain('Cuentas de ciudadanos');
  });

  it('la lista parte por quien tiene más deuda vencida', async () => {
    await abrir();

    const vencidos = component.cuentas.map(c => c.vencido);
    expect(vencidos).toEqual([...vencidos].sort((a, b) => b - a));
  });

  it('el saldo por pagar suma solo las deudas vigentes y vencidas', async () => {
    await abrir('u1');

    const deudas = deudasDe('u1');
    const porPagar = deudas.filter(esCobrable).reduce((suma, d) => suma + d.precio, 0);
    const vencido = deudas.filter(d => d.estado === EstadoPago.VENCIDO).reduce((suma, d) => suma + d.precio, 0);

    expect(component.cuenta?.ciudadano.nombre).toBe('Juan Vecino');
    expect(component.cuenta?.porPagar).toBe(porPagar);
    expect(component.cuenta?.vencido).toBe(vencido);
    expect(component.cuenta?.situacion).toBe(vencido > 0 ? 'MOROSO' : 'POR_VENCER');
    expect(component.deudasFiltradas.every(f => esCobrable(f.deuda))).toBeTrue();
    expect(fixture.nativeElement.querySelector('.ficha h2').textContent).toContain('Juan Vecino');
  });

  it('las deudas por pagar se ordenan de la que vence primero a la última', async () => {
    await abrir('u1');

    const fechas = component.deudasFiltradas.map(f => f.deuda.fechaVencimiento);
    expect(fechas).toEqual([...fechas].sort());
  });

  it('un pago con código de descuento muestra lo cobrado y cuánto se descontó', async () => {
    const deuda = deudasDe('u1').find(esCobrable)!;
    const pago: Pago = {
      nroTransaccion: 'TRX-111111',
      usuarioId: 'u1',
      fecha: new Date(),
      metodoPago: MetodoPago.TARJETA_DEBITO,
      items: [{ id: deuda.id, nombre: deuda.nombre, precio: deuda.precio, estado: deuda.estado, nameC: deuda.nameC }],
      total: deuda.precio - 10,
      estado: EstadoPago.PAGADO
    };
    localStorage.setItem('pagosRealizados', JSON.stringify([pago]));
    TestBed.inject(DeudasService).marcarPagadas([deuda.id]);

    await abrir('u1');

    expect(component.pagos.length).toBe(1);
    expect(component.pagos[0].descuento).toBe(10);
    expect(component.totalPagado).toBe(deuda.precio - 10);

    const fila = component.deudas.find(f => f.deuda.id === deuda.id)!;
    expect(fila.deuda.estado).toBe(EstadoPago.PAGADO);
    expect(fila.pago?.nroTransaccion).toBe('TRX-111111');
  });

  it('repactar deudas en un convenio no cambia el saldo por pagar', async () => {
    await abrir('u1');
    const saldoAntes = component.cuenta!.porPagar;
    const repactables = component.deudas
      .filter(f => !f.deuda.esCuota && esCobrable(f.deuda))
      .slice(0, 2)
      .map(f => f.deuda.id);

    TestBed.inject(ConveniosService).crearConvenio({
      usuarioId: 'u1',
      deudaIds: repactables,
      pie: 0,
      numeroCuotas: 2,
      fechaPrimeraCuota: sumarMeses(hoyTexto(), 1)
    });
    fixture.detectChanges();

    expect(component.cuenta!.porPagar).toBe(saldoAntes);
    expect(component.cantidadEn('EN_CONVENIO')).toBe(2);
    expect(component.convenios.length).toBe(1);
    expect(component.convenios[0].cuotasPagadas).toBe(0);
  });

  it('un ciudadano que no existe avisa y deja la lista a la vista', async () => {
    await abrir('no-existe');

    expect(component.cuenta).toBeNull();
    expect(component.usuarioNoEncontrado).toBe('no-existe');
    expect(fixture.nativeElement.querySelector('app-notificacion .notificacion--error')).not.toBeNull();
  });
});
