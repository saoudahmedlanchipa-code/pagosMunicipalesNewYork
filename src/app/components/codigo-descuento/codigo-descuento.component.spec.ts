import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CodigoDescuentoComponent } from './codigo-descuento.component';

describe('CodigoDescuentoComponent', () => {
  let component: CodigoDescuentoComponent;
  let fixture: ComponentFixture<CodigoDescuentoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CodigoDescuentoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CodigoDescuentoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
