import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { ConveniosComponent } from './convenios.component';
import { MontoPipe } from '../../shared/pipes/monto.pipe';

describe('ConveniosComponent', () => {
  let component: ConveniosComponent;
  let fixture: ComponentFixture<ConveniosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConveniosComponent, MontoPipe],
      // FormsModule: [(ngModel)] y #form="ngForm" | RouterTestingModule: routerLink y rutas
      imports: [FormsModule, RouterTestingModule],
      // Ignora componentes hijos como <app-navbar> o <app-notificacion> (prueba aislada)
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConveniosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
