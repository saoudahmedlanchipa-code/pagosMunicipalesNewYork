import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { PortalPagosComponent } from './portal-pagos.component';

describe('PortalPagosComponent', () => {
  let component: PortalPagosComponent;
  let fixture: ComponentFixture<PortalPagosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PortalPagosComponent],
      // FormsModule: [(ngModel)] y #form="ngForm" | RouterTestingModule: routerLink y rutas
      imports: [FormsModule, RouterTestingModule],
      // Ignora componentes hijos como <app-navbar> o <app-notificacion> (prueba aislada)
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PortalPagosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
