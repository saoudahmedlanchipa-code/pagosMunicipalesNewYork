import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavbarisComponent } from './navbaris.component';

describe('NavbarisComponent', () => {
  let component: NavbarisComponent;
  let fixture: ComponentFixture<NavbarisComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NavbarisComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NavbarisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
