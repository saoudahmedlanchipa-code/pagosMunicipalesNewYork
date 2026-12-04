import { Injectable } from '@angular/core';
import { CodigoDescto } from '../shared/models/interfaces/codigo-descto.interface';
@Injectable({
  providedIn: 'root'
})
export class CodigoDescuentoService {
  private codigos: CodigoDescto[] = [];

  constructor() {
    const datos = localStorage.getItem('codigosDescuento');

    if (datos != null) {
      this.codigos = JSON.parse(datos);
    }
  }

  generarCodigo(usuarioId: string, porcentaje: number, fechaVencimiento: string): CodigoDescto {
    const nuevoCodigo: CodigoDescto = {
      codigo: 'DESC' + Date.now() + usuarioId,
      usuarioId: usuarioId,
      porcentaje: porcentaje,
      fechaVencimiento: fechaVencimiento,
      utilizado: false
    };
    this.codigos.push(nuevoCodigo);
    this.guardarCodigos();
    return nuevoCodigo;
  }
  
  validarCodigo(codigo: string, usuarioId: string): CodigoDescto | undefined {
    const hoy = new Date().toISOString().slice(0,10);
    
    return this.codigos.find(c =>
      c.codigo === codigo &&
      c.usuarioId === usuarioId &&
      c.utilizado === false &&
      c.fechaVencimiento >= hoy
    );
  }

  utilizarCodigo(codigo: string, usuarioId: string): void {
    const encontrado = this.validarCodigo(codigo, usuarioId);
    if (encontrado !== undefined) {
      encontrado.utilizado = true;
      this.guardarCodigos();
    }

  }

  private guardarCodigos(): void {
    localStorage.setItem('codigosDescuento', JSON.stringify(this.codigos));
  }

  listarCodigosDisponibles(usuarioId: string): CodigoDescto[] {
    const hoy = new Date().toISOString().slice(0, 10);
    return this.codigos.filter(c =>
      c.usuarioId === usuarioId &&
      c.utilizado === false &&
      c.fechaVencimiento >= hoy
    );
  }
  
}
