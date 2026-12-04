import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { Concepto, CrearConceptoDto, EstadoPago, TipoConcepto } from '../shared/models';

/** Lo que define el precio de un cobro. Lo tienen tanto el Concepto como la Deuda. */
export type Tarifa = Pick<Concepto, 'montoBase' | 'recargoPorcentaje' | 'descuentoPorcentaje'>;

/**
 * Catálogo de conceptos de cobro de la Municipalidad.
 * El Administrador lo mantiene desde Tarifas y lo usa para asignar deudas.
 * Se guarda en localStorage para que los cambios sobrevivan a un F5.
 */
@Injectable({
  providedIn: 'root'
})
export class ConceptosService {

  private readonly LLAVE = 'conceptosCatalogo';

  private conceptos: Concepto[];
  private conceptos$: BehaviorSubject<Concepto[]>;

  constructor() {
    this.conceptos = this.cargar();
    this.conceptos$ = new BehaviorSubject<Concepto[]>(this.conceptos);
  }

  /** Todo el catálogo, incluidos los inactivos (vista de Tarifas). */
  todos$(): Observable<Concepto[]> {
    return this.conceptos$.asObservable();
  }

  /** Solo los activos: son los únicos que se pueden asignar como deuda. */
  listar(): Concepto[] {
    return this.conceptos.filter(c => c.activo);
  }

  buscarPorId(id: string): Concepto | undefined {
    return this.conceptos.find(c => c.id === id);
  }

  /** Crea un concepto nuevo a partir del DTO (el id lo genera el servicio). */
  crearConcepto(dto: CrearConceptoDto): Concepto {
    this.validar(dto);
    const nuevo: Concepto = { id: this.siguienteId(), ...this.limpiar(dto), activo: true };
    this.conceptos = [...this.conceptos, nuevo];
    this.guardar();
    return nuevo;
  }

  /** Cambia la tarifa de un concepto. Las deudas ya emitidas no se tocan. */
  actualizarConcepto(id: string, dto: CrearConceptoDto): Concepto {
    const actual = this.buscarPorId(id);
    if (!actual) {
      throw new Error('El concepto que intentas editar no existe.');
    }
    this.validar(dto, id);
    const actualizado: Concepto = { ...actual, ...this.limpiar(dto) };
    this.conceptos = this.conceptos.map(c => c.id === id ? actualizado : c);
    this.guardar();
    return actualizado;
  }

  /** Un concepto inactivo no se borra (hay deudas que lo usan): solo deja de ofrecerse. */
  cambiarActivo(id: string, activo: boolean): void {
    this.conceptos = this.conceptos.map(c => c.id === id ? { ...c, activo } : c);
    this.guardar();
  }

  /**
   * Precio de un cobro según su estado:
   * - vigente: monto base menos el descuento por pronto pago,
   * - vencido: monto base más el recargo por mora.
   */
  precioSegunEstado(tarifa: Tarifa, estado: EstadoPago): number {
    const factor = estado === EstadoPago.VENCIDO
      ? 1 + tarifa.recargoPorcentaje / 100
      : 1 - tarifa.descuentoPorcentaje / 100;
    return Math.round(tarifa.montoBase * factor);
  }

  /** Monto a cobrar por un concepto (por defecto, como deuda vigente). */
  calcularMonto(concepto: Concepto, estado: EstadoPago = EstadoPago.VIGENTE): number {
    return this.precioSegunEstado(concepto, estado);
  }

  private validar(dto: CrearConceptoDto, idEditando?: string): void {
    const nombre = dto.nombre.trim();
    if (nombre.length < 3) {
      throw new Error('El nombre debe tener al menos 3 caracteres.');
    }
    const repetido = this.conceptos.some(c =>
      c.id !== idEditando && c.nombre.toLowerCase() === nombre.toLowerCase()
    );
    if (repetido) {
      throw new Error(`Ya existe un concepto llamado "${nombre}".`);
    }
    if (!(dto.montoBase > 0)) {
      throw new Error('El monto base debe ser mayor que $0.');
    }
    if (dto.recargoPorcentaje < 0 || dto.recargoPorcentaje > 100) {
      throw new Error('El recargo debe estar entre 0% y 100%.');
    }
    if (dto.descuentoPorcentaje < 0 || dto.descuentoPorcentaje > 99) {
      throw new Error('El descuento debe estar entre 0% y 99%.');
    }
  }

  private limpiar(dto: CrearConceptoDto): CrearConceptoDto {
    return {
      nombre: dto.nombre.trim(),
      tipo: dto.tipo,
      descripcion: dto.descripcion.trim(),
      montoBase: Number(dto.montoBase),
      recargoPorcentaje: Number(dto.recargoPorcentaje) || 0,
      descuentoPorcentaje: Number(dto.descuentoPorcentaje) || 0
    };
  }

  private siguienteId(): string {
    const mayor = this.conceptos.reduce((max, c) => Math.max(max, Number(c.id.slice(1)) || 0), 0);
    return 'c' + (mayor + 1);
  }

  private guardar(): void {
    try {
      localStorage.setItem(this.LLAVE, JSON.stringify(this.conceptos));
    } catch {
      // sin espacio o modo privado: el catálogo sigue funcionando en memoria
    }
    this.conceptos$.next(this.conceptos);
  }

  private cargar(): Concepto[] {
    try {
      const texto = localStorage.getItem(this.LLAVE);
      if (texto !== null) {
        return JSON.parse(texto);
      }
    } catch {
      // si el dato guardado está dañado, se parte con el catálogo inicial
    }
    return this.catalogoInicial();
  }

  /** Catálogo de ejemplo. El orden importa: las deudas de ejemplo usan los ids c1..c8. */
  private catalogoInicial(): Concepto[] {
    const iniciales: CrearConceptoDto[] = [
      { nombre: 'Multa por exceso de velocidad', tipo: TipoConcepto.MULTA_TRANSITO, descripcion: 'Infracción de tránsito por exceso de velocidad.', montoBase: 1200, recargoPorcentaje: 10, descuentoPorcentaje: 0 },
      { nombre: 'Multa por estacionamiento indebido', tipo: TipoConcepto.MULTA_TRANSITO, descripcion: 'Estacionar en lugar prohibido.', montoBase: 25, recargoPorcentaje: 20, descuentoPorcentaje: 0 },
      { nombre: 'Contribución de bienes raíces', tipo: TipoConcepto.CONTRIBUCION, descripcion: 'Impuesto territorial del semestre.', montoBase: 800, recargoPorcentaje: 5, descuentoPorcentaje: 0 },
      { nombre: 'Derecho de aseo domiciliario', tipo: TipoConcepto.ASEO, descripcion: 'Retiro de basura domiciliaria.', montoBase: 45, recargoPorcentaje: 0, descuentoPorcentaje: 0 },
      { nombre: 'Patente comercial', tipo: TipoConcepto.PATENTE, descripcion: 'Patente anual para locales comerciales.', montoBase: 300, recargoPorcentaje: 15, descuentoPorcentaje: 0 },
      { nombre: 'Permiso de edificación', tipo: TipoConcepto.PERMISO, descripcion: 'Permiso para obras menores.', montoBase: 150, recargoPorcentaje: 0, descuentoPorcentaje: 0 },
      { nombre: 'Permiso de circulación', tipo: TipoConcepto.PERMISO, descripcion: 'Permiso anual del vehículo (10% de descuento por pago anticipado).', montoBase: 90, recargoPorcentaje: 0, descuentoPorcentaje: 10 },
      { nombre: 'Patente de alcoholes', tipo: TipoConcepto.PATENTE, descripcion: 'Patente de venta de alcoholes (20% de recargo si se paga atrasada).', montoBase: 500, recargoPorcentaje: 20, descuentoPorcentaje: 0 }
    ];
    return iniciales.map((dto, indice) => ({ id: 'c' + (indice + 1), ...dto, activo: true }));
  }
}
