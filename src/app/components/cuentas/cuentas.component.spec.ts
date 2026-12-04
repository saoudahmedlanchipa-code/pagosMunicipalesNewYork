import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { AuthService } from '../../services/auth.service';
import { MontoPipe } from '../../shared/pipes/monto.pipe';
import { Usuario2 } from '../../shared/models/interfaces/usuario2';
import { CuentasComponent } from './cuentas.component';

/**
 * Vista Cuentas del Administrador. Cada prueba parte con el localStorage vacío:
 * las cuentas de prueba (u1, u2, a1) y las deudas de ejemplo de u1 y u2.
 */
describe('CuentasComponent', () => {
  let fixture: ComponentFixture<CuentasComponent>;
  let component: CuentasComponent;

  const admin: Usuario2 = { id: 'a1', nombre: 'Lisset Municipal', correo: 'admin@nyc.gov', clave: 'admin1234', rol: 'Administrador' };

  const buscar = (id: string): Usuario2 => component.cuentas.find(c => c.id === id)!;

  beforeEach(async () => {
    localStorage.clear();
    localStorage.setItem('usuarioActual', JSON.stringify(admin));

    await TestBed.configureTestingModule({
      declarations: [CuentasComponent, MontoPipe],
      imports: [FormsModule, RouterTestingModule]
    }).compileComponents();

    fixture = TestBed.createComponent(CuentasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => localStorage.clear());

  it('lista todas las cuentas, con los administradores primero', () => {
    expect(component.cuentas.length).toBe(3);
    expect(component.cuentas[0].rol).toBe('Administrador');
    expect(component.totalCiudadanos).toBe(2);
  });

  it('crea una cuenta desde el formulario y lo deja limpio', () => {
    component.nombre = 'Ana Torres';
    component.correo = 'ana@nyc.gov';
    component.rol = 'Administrador';
    component.clave = 'clave123';

    component.guardar();

    expect(component.mensajeError).toBe('');
    expect(component.mensajeExito).toContain('Ana Torres');
    expect(component.cuentas.some(c => c.correo === 'ana@nyc.gov' && c.rol === 'Administrador')).toBeTrue();
    expect(component.nombre).toBe('');
  });

  it('no guarda si un dato no es válido', () => {
    component.nombre = 'Ana Torres';
    component.correo = 'maria@nyc.gov';
    component.clave = 'clave123';

    component.guardar();

    expect(component.mensajeError).toContain('Revisa');
    expect(component.errorCorreo).toContain('Ya existe');
    expect(component.cuentas.length).toBe(3);
  });

  it('no deja eliminar la propia cuenta ni la de un ciudadano con deudas', () => {
    expect(component.motivoNoEliminar(buscar('a1'))).toContain('propia');
    expect(component.motivoNoEliminar(buscar('u1'))).toContain('por pagar');
  });

  it('elimina un ciudadano sin deudas después de confirmar', () => {
    component.nombre = 'Ana Torres';
    component.correo = 'ana@nyc.gov';
    component.clave = 'clave123';
    component.guardar();
    const fila = component.cuentas.find(c => c.correo === 'ana@nyc.gov')!;
    expect(component.motivoNoEliminar(fila)).toBeNull();

    component.pedirEliminar(fila);
    component.confirmarEliminar(fila);

    expect(component.cuentas.some(c => c.id === fila.id)).toBeFalse();
    expect(component.mensajeTabla).toContain('Se eliminó');
  });

  it('un ciudadano con deudas por pagar no puede pasar a Administrador', () => {
    component.editar(buscar('u1'));
    component.rol = 'Administrador';

    component.guardar();

    expect(component.mensajeError).toContain('no puede pasar a ser Administrador');
    expect(TestBed.inject(AuthService).listarCuentas().find(c => c.id === 'u1')?.rol).toBe('Ciudadano');
  });

  it('al pulsar Editar dos veces en la misma cuenta, el formulario sigue mostrando sus datos', async () => {
    const juan = buscar('u1');

    component.editar(juan);
    fixture.detectChanges();
    await fixture.whenStable();
    component.editar(juan);
    fixture.detectChanges();
    await fixture.whenStable();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('#nombre');
    expect(input.value).toBe('Juan Vecino');
  });
});
