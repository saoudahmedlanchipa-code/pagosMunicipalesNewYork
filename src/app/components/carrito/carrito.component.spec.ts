import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { CarritoComponent } from './carrito.component';
import { SconceptosService } from '../../services/sconceptos.service';

describe('CarritoComponent', () => {
  let component: CarritoComponent;
  let fixture: ComponentFixture<CarritoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CarritoComponent],
      // FormsModule: [(ngModel)] y #form="ngForm" | RouterTestingModule: routerLink y rutas
      imports: [FormsModule, RouterTestingModule],
      // Ignora componentes hijos como <app-navbar> o <app-notificacion> (prueba aislada)
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CarritoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('quitar() saca la deuda del carrito, recalcula el total y muestra el aviso', () => {
    const servicio = TestBed.inject(SconceptosService);
    servicio.agregarCarro({ id: 1, precio: 1000 });
    servicio.agregarCarro({ id: 2, precio: 500 });
    component.ngOnInit();
    expect(component.totalPagar).toBe(1500);

    component.quitar(1);

    expect(component.productosCarrito.map(p => p.id)).toEqual([2]);
    expect(component.totalPagar).toBe(500);
    expect(component.mensajeQuitado).toContain('#1');
    expect(servicio.estaEnCarro({ id: 1 })).toBeFalse();
  });

  it('el botón Quitar de la tabla elimina la fila', () => {
    const servicio = TestBed.inject(SconceptosService);
    servicio.agregarCarro({ id: 7, precio: 300 });
    component.ngOnInit();
    fixture.detectChanges();

    const boton: HTMLButtonElement = fixture.nativeElement.querySelector('.btn-quitar');
    boton.click();
    fixture.detectChanges();

    expect(component.productosCarrito.length).toBe(0);
    expect(fixture.nativeElement.querySelector('.vacio')).toBeTruthy();
  });
});