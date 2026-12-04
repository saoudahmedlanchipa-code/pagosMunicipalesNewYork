import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
 
import { DeudasComponent } from './deudas.component';
import { EstadoPago } from '../../shared/models';
 
describe('DeudasComponent', () => {
  let component: DeudasComponent;
  let fixture: ComponentFixture<DeudasComponent>;
 
  beforeEach(async () => {
    // Sesión de Juan Vecino (u1) con las deudas de ejemplo del DeudasService
    localStorage.removeItem('deudasAsignadas');
    localStorage.setItem('usuarioActual', JSON.stringify(
      { id: 'u1', nombre: 'Juan Vecino', correo: 'ciudadano@nyc.gov', clave: '1234', rol: 'Ciudadano' }
    ));

    await TestBed.configureTestingModule({
      declarations: [DeudasComponent],
      imports: [FormsModule, RouterTestingModule],
      schemas: [NO_ERRORS_SCHEMA] // ignora <app-navbar> y <app-footer>
    }).compileComponents();
 
    fixture = TestBed.createComponent(DeudasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
 
  it('should create', () => {
    expect(component).toBeTruthy();
  });
 
  it('should list all debts without filters', () => {
    expect(component.totalResultados).toBe(6);
  });
 
  it('should offer real concept types in the filter', () => {
    const etiquetas = component.conceptos.map(c => c.etiqueta);
    expect(etiquetas).toContain('Multa de tránsito');
    expect(etiquetas).toContain('Patente');
    expect(etiquetas.some(e => e.startsWith('Concepto'))).toBeFalse();
  });
 
  it('should filter by concept type', () => {
    component.conceptoSeleccionado = 'MULTA_TRANSITO';
    expect(component.totalResultados).toBe(2);
    expect(component.resultados.every(d => d.tipo === 'MULTA_TRANSITO')).toBeTrue();
  });
 
  it('should filter by estado', () => {
    // El estado depende de la fecha de hoy, así que se revisa el filtro y no un número fijo
    component.estadoSeleccionado = EstadoPago.VIGENTE;
    const vigentes = component.deudas.filter(d => d.estado === EstadoPago.VIGENTE).length;
    expect(component.totalResultados).toBe(vigentes);
    expect(component.resultados.every(d => d.estado === EstadoPago.VIGENTE)).toBeTrue();
  });
 
  it('should toggle the detail of a debt', () => {
    const deuda = component.deudas[0];
    component.alternarDetalle(deuda);
    expect(component.deudaSeleccionada).toBe(deuda);
    component.alternarDetalle(deuda);
    expect(component.deudaSeleccionada).toBeNull();
  });
});
 
