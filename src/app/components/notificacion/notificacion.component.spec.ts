import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificacionComponent } from './notificacion.component';
import { TipoNotificacion } from '../../shared/models';

describe('NotificacionComponent (HU-06)', () => {
  let component: NotificacionComponent;
  let fixture: ComponentFixture<NotificacionComponent>;
  let html: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NotificacionComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(NotificacionComponent);
    component = fixture.componentInstance;
    html = fixture.nativeElement;
  });

  it('muestra una notificación de éxito con role="status"', () => {
    component.tipo = TipoNotificacion.EXITO;
    component.mensaje = 'Datos guardados.';
    fixture.detectChanges();

    const caja = html.querySelector('.notificacion')!;
    expect(caja.classList).toContain('notificacion--exito');
    expect(caja.getAttribute('role')).toBe('status');
    expect(caja.textContent).toContain('Datos guardados.');
  });

  it('muestra una notificación de error con role="alert"', () => {
    component.tipo = 'error';
    component.mensaje = 'Algo salió mal.';
    fixture.detectChanges();

    const caja = html.querySelector('.notificacion')!;
    expect(caja.classList).toContain('notificacion--error');
    expect(caja.getAttribute('role')).toBe('alert');
  });

  it('solo muestra la ✕ si es cerrable, y al apretarla avisa al padre', () => {
    fixture.detectChanges();
    expect(html.querySelector('.notificacion__cerrar')).toBeNull();

    component.cerrable = true;
    fixture.detectChanges();
    spyOn(component.cerrar, 'emit');
    html.querySelector<HTMLButtonElement>('.notificacion__cerrar')!.click();
    expect(component.cerrar.emit).toHaveBeenCalled();
  });
});
