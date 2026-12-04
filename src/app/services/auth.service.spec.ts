import { TestBed } from '@angular/core/testing';

import { GuardarCuentaDto } from '../shared/models';
import { Usuario2 } from '../shared/models/interfaces/usuario2';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  const admin: Usuario2 = { id: 'a1', nombre: 'Lisset Municipal', correo: 'admin@nyc.gov', clave: 'admin1234', rol: 'Administrador' };

  const cuenta = (cambios: Partial<GuardarCuentaDto> = {}): GuardarCuentaDto => ({
    nombre: 'Ana Torres',
    correo: 'ana@nyc.gov',
    rol: 'Ciudadano',
    clave: 'clave123',
    ...cambios
  });

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  afterEach(() => localStorage.clear());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('conserva las cuentas creadas antes desde "Crear cuenta"', () => {
    localStorage.setItem('usuariosRegistrados', JSON.stringify([
      { id: 'u99', nombre: 'Pedro Antiguo', correo: 'pedro@nyc.gov', clave: 'abc12345', rol: 'Ciudadano' }
    ]));

    const recargado = new AuthService();

    expect(recargado.listarCuentas().map(u => u.id)).toEqual(['u1', 'u2', 'a1', 'u99']);
    expect(recargado.login('pedro@nyc.gov', 'abc12345')?.id).toBe('u99');
  });

  it('registrarUsuario sigue creando ciudadanos y rechaza correos repetidos', () => {
    expect(service.registrarUsuario('Pedro Soto', 'pedro@nyc.gov', 'clave123')).toBeTrue();
    expect(service.registrarUsuario('Otro Pedro', 'PEDRO@nyc.gov', 'clave123')).toBeFalse();
    expect(new AuthService().listarCiudadanos().some(u => u.correo === 'pedro@nyc.gov')).toBeTrue();
  });

  it('crea una cuenta que puede iniciar sesión, también después de un F5', () => {
    const creada = service.crearCuenta(cuenta({ correo: 'Ana@NYC.gov' }));

    expect(creada.correo).toBe('ana@nyc.gov');
    expect(new AuthService().login('ana@nyc.gov', 'clave123')?.id).toBe(creada.id);
  });

  it('dos cuentas creadas seguidas no comparten el id', () => {
    const una = service.crearCuenta(cuenta());
    const otra = service.crearCuenta(cuenta({ correo: 'otra@nyc.gov' }));
    expect(una.id).not.toBe(otra.id);
  });

  it('valida los datos con las mismas reglas del registro', () => {
    expect(() => service.crearCuenta(cuenta({ correo: 'MARIA@nyc.gov' }))).toThrowError(/Ya existe una cuenta/);
    expect(() => service.crearCuenta(cuenta({ clave: '1234' }))).toThrowError(/entre 8 y 64/);
    expect(() => service.crearCuenta(cuenta({ nombre: 'Ana 2' }))).toThrowError(/solo puede tener letras/);
    expect(() => service.crearCuenta(cuenta({ correo: 'ana@nyc' }))).toThrowError(/correo válido/);
  });

  it('al editar, una contraseña vacía mantiene la actual', () => {
    service.actualizarCuenta('u1', cuenta({ nombre: 'Juan Pérez', correo: 'ciudadano@nyc.gov', clave: '' }));

    expect(service.login('ciudadano@nyc.gov', '1234')?.nombre).toBe('Juan Pérez');
  });

  it('editar la propia cuenta actualiza la sesión, pero no permite quitarse el rol', () => {
    localStorage.setItem('usuarioActual', JSON.stringify(admin));
    const datos = { nombre: 'Lisset Rivas', correo: 'admin@nyc.gov', clave: '' };

    service.actualizarCuenta('a1', { ...datos, rol: 'Administrador' });

    expect(service.getUsuarioActual()?.nombre).toBe('Lisset Rivas');
    expect(() => service.actualizarCuenta('a1', { ...datos, rol: 'Ciudadano' })).toThrowError(/a ti mismo/);
  });

  it('elimina cuentas, pero no la propia ni la del último Administrador', () => {
    localStorage.setItem('usuarioActual', JSON.stringify(admin));

    expect(() => service.eliminarCuenta('a1')).toThrowError(/propia cuenta/);

    service.eliminarCuenta('u2');
    expect(service.listarCuentas().some(u => u.id === 'u2')).toBeFalse();
    expect(new AuthService().login('maria@nyc.gov', '1234')).toBeNull();

    localStorage.removeItem('usuarioActual');
    expect(() => service.eliminarCuenta('a1')).toThrowError(/al menos un Administrador/);
  });
});
