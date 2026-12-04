import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { PagoService } from '../../services/pago.service';
import { EstadoPago, ItemCarrito, MetodoPago, Pago, TipoConcepto } from '../../shared/models';
import { calcularReporte } from './recaudacion';
import { ReportesComponent } from './reportes.component';
import { NotificacionComponent } from '../notificacion/notificacion.component';

describe('Reportes de recaudación', () => {
  const filtros = { desde: '', hasta: '', tipo: '' } as const;
  const multa: ItemCarrito = { id: 1, nombre: 'Multa', nameC: 'Multa de tránsito', precio: 10, estado: 'VENCIDO' };
  const cuota = { ...multa, id: 2, nameC: 'Convenio de pago', tipo: TipoConcepto.PERMISO };
  const pago: Pago = {
    usuarioId: 'prueba', nroTransaccion: 'prueba', fecha: new Date(2026, 11, 4, 23, 55),
    metodoPago: MetodoPago.TRANSFERENCIA, estado: EstadoPago.PAGADO,
    items: [multa, cuota, { ...multa, id: 3 }], total: 25
  };

  it('reparte el descuento, conserva los centavos y cuenta cada transacción una vez', () => {
    const r = calcularReporte([pago, { ...pago, estado: EstadoPago.RECHAZADO }], filtros);
    expect(r.centavos).toBe(2500);
    expect(r.transacciones).toBe(1);
    expect(r.cantidad).toBe(3);
    expect(r.filas.map(f => f.centavos)).toEqual([1666, 834]);
  });

  it('incluye ambos extremos del período y solo la parte pagada del concepto', () => {
    const r = calcularReporte([pago], { desde: '2026-12-04', hasta: '2026-12-04', tipo: TipoConcepto.PERMISO });
    expect([r.transacciones, r.cantidad, r.centavos]).toEqual([1, 1, 834]);
    expect(calcularReporte([pago], { ...filtros, hasta: '2026-12-03' }).filas).toEqual([]);
  });

  it('muestra el pago aprobado por el servicio después de recargar el historial', fakeAsync(() => {
    let registro: string | null = null;
    spyOn(Storage.prototype, 'getItem').and.callFake(() => registro);
    spyOn(Storage.prototype, 'setItem').and.callFake((_clave, valor) => { registro = valor; });
    const servicio = new PagoService();
    const dto = { usuarioId: pago.usuarioId, deudaIds: ['1'], metodoPago: pago.metodoPago };
    servicio.procesarPago(dto, [multa], 9, '1234').subscribe();
    servicio.procesarPago(dto, [cuota], 10, '0000').subscribe({ error: () => {} });
    tick(2000);
    const componente = new ReportesComponent(new PagoService());
    expect(componente.reporte.transacciones).toBe(1);
    expect(componente.reporte.centavos).toBe(900);
  }));

  it('actualiza los filtros desde la pantalla, valida el rango y permite limpiarlo', async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule], declarations: [ReportesComponent, NotificacionComponent],
      providers: [{ provide: PagoService, useValue: { obtenerPagos: () => [pago] } }]
    }).compileComponents();
    const vista = TestBed.createComponent(ReportesComponent);
    vista.detectChanges();
    await vista.whenStable();
    const html: HTMLElement = vista.nativeElement;
    const campo = html.querySelector<HTMLInputElement>('#desde')!;
    campo.value = '2027-01-01';
    campo.dispatchEvent(new Event('input'));
    vista.detectChanges();
    expect(html.textContent).toContain('No hay pagos que coincidan');
    const hasta = html.querySelector<HTMLInputElement>('#hasta')!;
    hasta.value = '2026-12-31';
    hasta.dispatchEvent(new Event('input'));
    vista.detectChanges();
    expect(html.querySelector('[role="alert"]')).toBeTruthy();
    html.querySelector('button')!.click();
    vista.detectChanges();
    expect(html.querySelector('tfoot')?.textContent).toContain('$25.00');
  });
});
