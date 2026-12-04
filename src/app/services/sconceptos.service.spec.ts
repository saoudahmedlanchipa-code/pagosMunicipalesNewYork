import { TestBed } from '@angular/core/testing';

import { SconceptosService } from './sconceptos.service';

describe('SconceptosService', () => {
  let service: SconceptosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SconceptosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('no agrega dos veces la misma deuda', () => {
    expect(service.agregarCarro({ id: 1 })).toBeTrue();
    expect(service.agregarCarro({ id: 1 })).toBeFalse();
    expect(service.obtenerCarro().length).toBe(1);
  });

  it('quita una deuda del carrito por su id', () => {
    service.agregarCarro({ id: 1 });
    service.agregarCarro({ id: 2 });

    expect(service.quitarDelCarro(1)).toBeTrue();
    expect(service.obtenerCarro().map(p => p.id)).toEqual([2]);
    expect(service.estaEnCarro({ id: 1 })).toBeFalse();
  });

  it('devuelve false al quitar una deuda que no está en el carrito', () => {
    service.agregarCarro({ id: 1 });

    expect(service.quitarDelCarro(99)).toBeFalse();
    expect(service.obtenerCarro().length).toBe(1);
  });

  it('obtenerCarro entrega una copia que no modifica el carrito', () => {
    service.agregarCarro({ id: 1 });
    const copia = service.obtenerCarro();
    copia.pop();

    expect(service.obtenerCarro().length).toBe(1);
  });
});