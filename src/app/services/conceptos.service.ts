import { Injectable } from '@angular/core';

import { Concepto, CrearConceptoDto, TipoConcepto } from '../shared/models';

/**
 * Catálogo de conceptos de cobro de la Municipalidad.
 * El Administrador los usa para asignar deudas a los ciudadanos.
 */
@Injectable({
  providedIn: 'root'
})
export class ConceptosService {

  private conceptos: Concepto[] = [];

  constructor() {
    // Catálogo inicial (simulado, no hay backend)
    const iniciales: CrearConceptoDto[] = [
      { nombre: 'Multa por exceso de velocidad', tipo: TipoConcepto.MULTA_TRANSITO, descripcion: 'Infracción de tránsito por exceso de velocidad.', montoBase: 1200, recargoPorcentaje: 0, descuentoPorcentaje: 0 },
      { nombre: 'Multa por estacionamiento indebido', tipo: TipoConcepto.MULTA_TRANSITO, descripcion: 'Estacionar en lugar prohibido.', montoBase: 25, recargoPorcentaje: 0, descuentoPorcentaje: 0 },
      { nombre: 'Contribución de bienes raíces', tipo: TipoConcepto.CONTRIBUCION, descripcion: 'Impuesto territorial del semestre.', montoBase: 800, recargoPorcentaje: 0, descuentoPorcentaje: 0 },
      { nombre: 'Derecho de aseo domiciliario', tipo: TipoConcepto.ASEO, descripcion: 'Retiro de basura domiciliaria.', montoBase: 45, recargoPorcentaje: 0, descuentoPorcentaje: 0 },
      { nombre: 'Patente comercial', tipo: TipoConcepto.PATENTE, descripcion: 'Patente anual para locales comerciales.', montoBase: 300, recargoPorcentaje: 0, descuentoPorcentaje: 0 },
      { nombre: 'Permiso de edificación', tipo: TipoConcepto.PERMISO, descripcion: 'Permiso para obras menores.', montoBase: 150, recargoPorcentaje: 0, descuentoPorcentaje: 0 },
      { nombre: 'Permiso de circulación', tipo: TipoConcepto.PERMISO, descripcion: 'Permiso anual del vehículo (10% de descuento por pago anticipado).', montoBase: 90, recargoPorcentaje: 0, descuentoPorcentaje: 10 },
      { nombre: 'Patente de alcoholes', tipo: TipoConcepto.PATENTE, descripcion: 'Patente de venta de alcoholes (20% de recargo).', montoBase: 500, recargoPorcentaje: 20, descuentoPorcentaje: 0 }
    ];
    iniciales.forEach(dto => this.crearConcepto(dto));
  }

  listar(): Concepto[] {
    return this.conceptos.filter(c => c.activo);
  }

  buscarPorId(id: string): Concepto | undefined {
    return this.conceptos.find(c => c.id === id);
  }

  /** Crea un concepto nuevo a partir del DTO (el id lo genera el servicio). */
  crearConcepto(dto: CrearConceptoDto): Concepto {
    const nuevo: Concepto = {
      id: 'c' + (this.conceptos.length + 1),
      ...dto,
      activo: true
    };
    this.conceptos.push(nuevo);
    return nuevo;
  }

  /** Monto final = monto base + recargo - descuento. */
  calcularMonto(concepto: Concepto): number {
    const factor = 1 + concepto.recargoPorcentaje / 100 - concepto.descuentoPorcentaje / 100;
    return Math.round(concepto.montoBase * factor);
  }
}
