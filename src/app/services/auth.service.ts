import { Injectable } from '@angular/core';
import { GuardarCuentaDto } from '../shared/models';
import { Usuario2 } from '../shared/models/interfaces/usuario2';
import { validarClave, validarCorreo, validarNombreCompleto } from '../shared/utils/validar-cuenta';


@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly LLAVE = 'usuarioActual';

  /** Todas las cuentas: las de prueba, las de "Crear cuenta" y las que administra el Administrador. */
  private readonly LLAVE_CUENTAS = 'cuentasUsuarios';

  /**
   * Llave anterior: solo guardaba las cuentas creadas desde "Crear cuenta".
   * Se lee una sola vez, la primera vez que se arma la lista completa, para no perder esas cuentas.
   */
  private readonly LLAVE_REGISTRADOS = 'usuariosRegistrados';

  /** Usuarios simulados: en esta etapa del curso no hay backend */
  private readonly usuariosBase: Usuario2[] = [
    { id: 'u1', nombre: 'Juan Vecino', correo: 'ciudadano@nyc.gov', clave: '1234', rol: 'Ciudadano' },
    { id: 'u2', nombre: 'María González', correo: 'maria@nyc.gov', clave: '1234', rol: 'Ciudadano' },
    { id: 'a1', nombre: 'Lisset Municipal', correo: 'admin@nyc.gov', clave: 'admin1234', rol: 'Administrador' }
  ];

  /** Se guardan en localStorage para que los cambios sobrevivan a un F5. */
  private usuarios: Usuario2[] = this.cargarCuentas();

  login(correo: string, clave: string): Usuario2 | null {
    const correoNormalizado = correo.trim().toLowerCase();
    const encontrado = this.usuarios.find(
      u => u.correo.toLowerCase() === correoNormalizado && u.clave === clave
    );
    if (!encontrado) {
      return null;
    }
    localStorage.setItem(this.LLAVE, JSON.stringify(encontrado));
    return encontrado;
  }

  /** Crea una cuenta de ciudadano. Devuelve false si el correo ya existe. */
  registrarUsuario(nombre: string, correo: string, clave: string): boolean {
    const correoNormalizado = correo.trim().toLowerCase();
    if (this.correoEnUso(correoNormalizado)) {
      return false;
    }

    const nuevo: Usuario2 = {
      id: this.nuevoId('u'),
      nombre: nombre.trim(),
      correo: correoNormalizado,
      clave,
      rol: 'Ciudadano'
    };

    this.usuarios = [...this.usuarios, nuevo];
    this.guardarCuentas();
    return true;
  }

  /** Ciudadanos a los que el Administrador les puede asignar deudas. */
  listarCiudadanos(): Usuario2[] {
    return this.usuarios.filter(u => u.rol === 'Ciudadano');
  }

  logout(): void {
    localStorage.removeItem(this.LLAVE);
  }

  getUsuarioActual(): Usuario2 | null {
    const texto = localStorage.getItem(this.LLAVE);
    return texto === null ? null : JSON.parse(texto);
  }

  estaLogueado(): boolean {
    return this.getUsuarioActual() !== null;
  }

  esAdmin(): boolean {
    return this.getUsuarioActual()?.rol === 'Administrador';
  }

  /**
   * Actualiza los datos editables del perfil (nombre y, opcionalmente, la clave).
   * Sin backend, el cambio vive en la lista simulada y en la sesión guardada.
   */
  actualizarPerfil(nombre: string, nuevaClave?: string): Usuario2 | null {
    const actual = this.getUsuarioActual();
    if (actual === null || !nombre.trim()) {
      return null;
    }

    const actualizado: Usuario2 = {
      ...actual,
      nombre: nombre.trim(),
      clave: nuevaClave?.trim() ? nuevaClave.trim() : actual.clave
    };

    this.usuarios = this.usuarios.map(u => u.id === actualizado.id ? actualizado : u);
    this.guardarCuentas();
    localStorage.setItem(this.LLAVE, JSON.stringify(actualizado));
    return actualizado;
  }

  // ---------- Administración de cuentas (vista Cuentas del Administrador) ----------

  /** Todas las cuentas, ciudadanos y administradores. */
  listarCuentas(): Usuario2[] {
    return [...this.usuarios];
  }

  /** true si otra cuenta ya usa ese correo (sin distinguir mayúsculas). */
  correoEnUso(correo: string, exceptoId?: string): boolean {
    const correoNormalizado = correo.trim().toLowerCase();
    return this.usuarios.some(u => u.id !== exceptoId && u.correo.toLowerCase() === correoNormalizado);
  }

  crearCuenta(dto: GuardarCuentaDto): Usuario2 {
    this.validarCuenta(dto, true);

    const nueva: Usuario2 = {
      id: this.nuevoId(dto.rol === 'Administrador' ? 'a' : 'u'),
      nombre: dto.nombre.trim(),
      correo: dto.correo.trim().toLowerCase(),
      clave: dto.clave,
      rol: dto.rol
    };

    this.usuarios = [...this.usuarios, nueva];
    this.guardarCuentas();
    return nueva;
  }

  /** Edita una cuenta. Si dto.clave viene vacía, se mantiene la contraseña actual. */
  actualizarCuenta(id: string, dto: GuardarCuentaDto): Usuario2 {
    const actual = this.usuarios.find(u => u.id === id);
    if (!actual) {
      throw new Error('La cuenta que intentas editar ya no existe.');
    }
    this.validarCuenta(dto, false, id);

    if (actual.rol === 'Administrador' && dto.rol !== 'Administrador') {
      if (id === this.getUsuarioActual()?.id) {
        throw new Error('No puedes quitarte a ti mismo el rol de Administrador.');
      }
      if (this.cantidadAdministradores() === 1) {
        throw new Error('Debe quedar al menos un Administrador.');
      }
    }

    const actualizada: Usuario2 = {
      ...actual,
      nombre: dto.nombre.trim(),
      correo: dto.correo.trim().toLowerCase(),
      rol: dto.rol,
      clave: dto.clave ? dto.clave : actual.clave
    };

    this.usuarios = this.usuarios.map(u => u.id === id ? actualizada : u);
    this.guardarCuentas();

    // Si el Administrador edita su propia cuenta, la sesión también se actualiza
    if (id === this.getUsuarioActual()?.id) {
      localStorage.setItem(this.LLAVE, JSON.stringify(actualizada));
    }
    return actualizada;
  }

  /** Elimina una cuenta. Devuelve la cuenta eliminada. */
  eliminarCuenta(id: string): Usuario2 {
    const cuenta = this.usuarios.find(u => u.id === id);
    if (!cuenta) {
      throw new Error('La cuenta que intentas eliminar ya no existe.');
    }
    if (id === this.getUsuarioActual()?.id) {
      throw new Error('No puedes eliminar tu propia cuenta mientras la estás usando.');
    }
    if (cuenta.rol === 'Administrador' && this.cantidadAdministradores() === 1) {
      throw new Error('Debe quedar al menos un Administrador.');
    }

    this.usuarios = this.usuarios.filter(u => u.id !== id);
    this.guardarCuentas();
    return cuenta;
  }

  cantidadAdministradores(): number {
    return this.usuarios.filter(u => u.rol === 'Administrador').length;
  }

  private validarCuenta(dto: GuardarCuentaDto, esNueva: boolean, exceptoId?: string): void {
    const error = validarNombreCompleto(dto.nombre) ||
      validarCorreo(dto.correo) ||
      (esNueva || dto.clave ? validarClave(dto.clave) : '');
    if (error) {
      throw new Error(error);
    }
    if (dto.rol !== 'Ciudadano' && dto.rol !== 'Administrador') {
      throw new Error('Elige si la cuenta es de un Ciudadano o de un Administrador.');
    }
    if (this.correoEnUso(dto.correo, exceptoId)) {
      throw new Error('Ya existe una cuenta con ese correo.');
    }
  }

  /** "u1733270400000"; si dos cuentas se crean en el mismo milisegundo, la segunda suma 1. */
  private nuevoId(prefijo: string): string {
    let numero = Date.now();
    while (this.usuarios.some(u => u.id === prefijo + numero)) {
      numero++;
    }
    return prefijo + numero;
  }

  private cargarCuentas(): Usuario2[] {
    try {
      const texto = localStorage.getItem(this.LLAVE_CUENTAS);
      if (texto !== null) {
        return JSON.parse(texto);
      }
    } catch {
      // si el dato guardado está dañado, se vuelve a armar la lista
    }
    // Primera vez: cuentas de prueba más las creadas antes desde "Crear cuenta"
    return [...this.usuariosBase, ...this.cargarRegistradosAnteriores()];
  }

  private cargarRegistradosAnteriores(): Usuario2[] {
    try {
      const texto = localStorage.getItem(this.LLAVE_REGISTRADOS);
      return texto === null ? [] : JSON.parse(texto);
    } catch {
      return [];
    }
  }

  private guardarCuentas(): void {
    try {
      localStorage.setItem(this.LLAVE_CUENTAS, JSON.stringify(this.usuarios));
    } catch {
      // sin espacio o modo privado: las cuentas siguen funcionando en memoria
    }
  }
}
