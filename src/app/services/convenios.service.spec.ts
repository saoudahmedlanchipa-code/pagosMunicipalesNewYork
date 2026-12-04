import { TestBed } from '@angular/core/testing';

import { EstadoConvenio, EstadoPago, TipoCondonacion } from '../shared/models';
import { hoyTexto, sumarMeses } from '../shared/utils/fechas';
import { ConceptosService } from './conceptos.service';
import { ConveniosService } from './convenios.service';
import { DeudasService } from './deudas.service';

/**
 * Reglas de negocio de Tarifas, Convenios y Condonaciones.
 * Cada prueba parte con el localStorage vacío (catálogo y deudas de ejemplo).
 */
describe('ConveniosService (tarifas, convenios y condonaciones)', () => {
  let conceptos: ConceptosService;
  let deudas: DeudasService;
  let convenios: ConveniosService;

  const hace2Meses = sumarMeses(hoyTexto(), -2);
  const en1Mes = sumarMeses(hoyTexto(), 1);

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    conceptos = TestBed.inject(ConceptosService);
    deudas = TestBed.inject(DeudasService);
    convenios = TestBed.inject(ConveniosService);
  });

  afterEach(() => localStorage.clear());

  it('cobra con descuento si está vigente y con recargo si está vencida', () => {
    const alcoholes = conceptos.buscarPorId('c8')!;       // base 500, recargo 20%
    const circulacion = conceptos.buscarPorId('c7')!;     // base 90, descuento 10%
    expect(conceptos.precioSegunEstado(alcoholes, EstadoPago.VIGENTE)).toBe(500);
    expect(conceptos.precioSegunEstado(alcoholes, EstadoPago.VENCIDO)).toBe(600);
    expect(conceptos.precioSegunEstado(circulacion, EstadoPago.VIGENTE)).toBe(81);
    expect(conceptos.precioSegunEstado(circulacion, EstadoPago.VENCIDO)).toBe(90);
  });

  it('editar una tarifa no cambia las deudas ya emitidas', () => {
    const deuda = deudas.asignarDeuda({ usuarioId: 'u9', conceptoId: 'c1', fechaVencimiento: en1Mes });
    conceptos.actualizarConcepto('c1', { ...conceptos.buscarPorId('c1')!, montoBase: 5000 });
    expect(deudas.buscarPorId(deuda.id)!.precio).toBe(1200);
  });

  it('no permite dos conceptos con el mismo nombre', () => {
    expect(() => conceptos.crearConcepto({
      nombre: 'patente comercial', tipo: conceptos.buscarPorId('c5')!.tipo, descripcion: '',
      montoBase: 10, recargoPorcentaje: 0, descuentoPorcentaje: 0
    })).toThrowError(/Ya existe/);
  });

  it('una deuda con fecha pasada nace vencida y con recargo', () => {
    const deuda = deudas.asignarDeuda({ usuarioId: 'u9', conceptoId: 'c1', fechaVencimiento: hace2Meses });
    expect(deuda.estado).toBe(EstadoPago.VENCIDO);
    expect(deuda.precio).toBe(1320); // 1200 + 10%
  });

  describe('convenios', () => {
    function crearConvenioDePrueba() {
      const multa = deudas.asignarDeuda({ usuarioId: 'u9', conceptoId: 'c1', fechaVencimiento: hace2Meses });       // 1320
      const contribucion = deudas.asignarDeuda({ usuarioId: 'u9', conceptoId: 'c3', fechaVencimiento: hace2Meses }); // 840
      const convenio = convenios.crearConvenio({
        usuarioId: 'u9',
        deudaIds: [multa.id, contribucion.id],
        pie: 160,
        numeroCuotas: 6,
        fechaPrimeraCuota: en1Mes
      });
      return { multa, contribucion, convenio };
    }

    it('crea el pie y las cuotas, que suman exactamente el total', () => {
      const { multa, contribucion, convenio } = crearConvenioDePrueba();

      expect(convenio.montoTotal).toBe(2160);
      expect(convenio.cuotaIds.length).toBe(7); // pie + 6 cuotas
      const cuotas = convenio.cuotaIds.map(id => deudas.buscarPorId(id)!);
      expect(cuotas.reduce((suma, c) => suma + c.precio, 0)).toBe(2160);
      expect(cuotas.map(c => c.precio)).toEqual([160, 333, 333, 333, 333, 333, 335]);
      expect(cuotas[2].fechaVencimiento).toBe(sumarMeses(en1Mes, 1));

      expect(deudas.buscarPorId(multa.id)!.estado).toBe(EstadoPago.EN_CONVENIO);
      expect(deudas.buscarPorId(contribucion.id)!.estado).toBe(EstadoPago.EN_CONVENIO);
    });

    it('al pagar todas las cuotas se cumple el convenio y las deudas originales quedan pagadas', () => {
      const { multa, convenio } = crearConvenioDePrueba();

      deudas.marcarPagadas(convenio.cuotaIds.slice(0, 3));
      expect(deudas.buscarPorId(multa.id)!.estado).toBe(EstadoPago.EN_CONVENIO);

      deudas.marcarPagadas(convenio.cuotaIds);
      expect(deudas.buscarPorId(multa.id)!.estado).toBe(EstadoPago.PAGADO);

      let estado: EstadoConvenio | undefined;
      convenios.todos$().subscribe(lista => estado = lista.find(c => c.id === convenio.id)?.estado);
      expect(estado).toBe(EstadoConvenio.CUMPLIDO);
    });

    it('anular devuelve las deudas originales a cobro, pero no si ya hay cuotas pagadas', () => {
      const { multa, convenio } = crearConvenioDePrueba();

      deudas.marcarPagadas([convenio.cuotaIds[0]]);
      expect(() => convenios.anularConvenio(convenio.id)).toThrowError(/ya pagó 1 cuota/);

      const otro = crearConvenioDePrueba();
      convenios.anularConvenio(otro.convenio.id);
      expect(deudas.buscarPorId(otro.multa.id)!.estado).toBe(EstadoPago.VENCIDO);
      expect(deudas.buscarPorId(otro.convenio.cuotaIds[1])!.estado).toBe(EstadoPago.ANULADO);
      expect(deudas.buscarPorId(multa.id)!.estado).toBe(EstadoPago.EN_CONVENIO);
    });

    it('valida la selección y las condiciones', () => {
      const chica = deudas.asignarDeuda({ usuarioId: 'u9', conceptoId: 'c2', fechaVencimiento: hace2Meses }); // 30
      expect(convenios.validarConvenio([], 0, 6, en1Mes)).toMatch(/al menos una deuda/);
      expect(convenios.validarConvenio([chica], 30, 2, en1Mes)).toMatch(/pie/);
      expect(convenios.validarConvenio([chica], 0, 6, en1Mes)).toMatch(/al menos \$10/);
      expect(convenios.validarConvenio([chica], 0, 2, hace2Meses)).toMatch(/fecha pasada/);
      expect(convenios.validarConvenio([chica], 0, 2, en1Mes)).toBeNull();

      const { convenio } = crearConvenioDePrueba();
      const cuota = deudas.buscarPorId(convenio.cuotaIds[1])!;
      expect(convenios.validarConvenio([cuota], 0, 2, en1Mes)).toMatch(/no se pueden volver a repactar/);
    });
  });

  describe('condonaciones', () => {
    it('condonar solo el recargo deja la deuda vencida por su monto base', () => {
      const deuda = deudas.asignarDeuda({ usuarioId: 'u9', conceptoId: 'c8', fechaVencimiento: hace2Meses }); // 600
      const registro = convenios.condonar({ deudaId: deuda.id, tipo: TipoCondonacion.RECARGO, motivo: 'Primera mora del contribuyente' });

      expect(registro.montoCondonado).toBe(100);
      const actualizada = deudas.buscarPorId(deuda.id)!;
      expect(actualizada.estado).toBe(EstadoPago.VENCIDO);
      expect(actualizada.precio).toBe(500);
    });

    it('condonar el total deja la deuda condonada y exige motivo', () => {
      const deuda = deudas.asignarDeuda({ usuarioId: 'u9', conceptoId: 'c4', fechaVencimiento: en1Mes });
      expect(() => convenios.condonar({ deudaId: deuda.id, tipo: TipoCondonacion.TOTAL, motivo: 'corto' }))
        .toThrowError(/motivo/);

      convenios.condonar({ deudaId: deuda.id, tipo: TipoCondonacion.TOTAL, motivo: 'Error en la emisión del cobro' });
      expect(deudas.buscarPorId(deuda.id)!.estado).toBe(EstadoPago.CONDONADO);
    });

    it('no condona el recargo de una deuda vigente', () => {
      const deuda = deudas.asignarDeuda({ usuarioId: 'u9', conceptoId: 'c8', fechaVencimiento: en1Mes });
      expect(() => convenios.condonar({ deudaId: deuda.id, tipo: TipoCondonacion.RECARGO, motivo: 'Motivo suficientemente largo' }))
        .toThrowError(/no tiene recargo/);
    });
  });
});
