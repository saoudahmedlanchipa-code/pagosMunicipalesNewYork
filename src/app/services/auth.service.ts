import { Injectable } from '@angular/core';
import { Usuario2 } from '../shared/models/interfaces/usuario2';
 
 
@Injectable({ providedIn: 'root' })
export class AuthService {
 
  private readonly LLAVE = 'usuarioActual';
  private readonly LLAVE_REGISTRADOS = 'usuariosRegistrados';
 
  /** Usuarios simulados: en esta etapa del curso no hay backend */
  private readonly usuariosBase: Usuario2[] = [
    { id: 'u1', nombre: 'Juan Vecino', correo: 'ciudadano@nyc.gov', clave: '1234', rol: 'Ciudadano' },
    { id: 'u2', nombre: 'María González', correo: 'maria@nyc.gov', clave: '1234', rol: 'Ciudadano' },
    { id: 'a1', nombre: 'Lisset Municipal', correo: 'admin@nyc.gov', clave: 'admin1234', rol: 'Administrador' }
  ];
 
  /** Usuarios creados desde "Crear cuenta" (se guardan para sobrevivir a un F5) */
  private registrados: Usuario2[] = this.cargarRegistrados();
 
  private usuarios: Usuario2[] = [...this.usuariosBase, ...this.registrados];
 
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
    if (this.usuarios.some(u => u.correo.toLowerCase() === correoNormalizado)) {
      return false;
    }
 
    const nuevo: Usuario2 = {
      id: 'u' + Date.now(),
      nombre: nombre.trim(),
      correo: correoNormalizado,
      clave,
      rol: 'Ciudadano'
    };
 
    this.usuarios.push(nuevo);
    this.registrados.push(nuevo);
    this.guardarRegistrados();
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
    this.registrados = this.registrados.map(u => u.id === actualizado.id ? actualizado : u);
    this.guardarRegistrados();
    localStorage.setItem(this.LLAVE, JSON.stringify(actualizado));
    return actualizado;
  }
 
  private cargarRegistrados(): Usuario2[] {
    try {
      const texto = localStorage.getItem(this.LLAVE_REGISTRADOS);
      return texto === null ? [] : JSON.parse(texto);
    } catch {
      return [];
    }
  }
 
  private guardarRegistrados(): void {
    localStorage.setItem(this.LLAVE_REGISTRADOS, JSON.stringify(this.registrados));
  }
}

