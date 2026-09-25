import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PortalPagosComponent } from './portal-pagos.component';

describe('PortalPagosComponent', () => {
  let component: PortalPagosComponent;
  let fixture: ComponentFixture<PortalPagosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PortalPagosComponent]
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