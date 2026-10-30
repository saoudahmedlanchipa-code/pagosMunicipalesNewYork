import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';

import { Noticia } from '../shared/models/interfaces/noticia.interface';

const NOTICIAS_SEMILLA: Noticia[] = [
  {
    id: 1,
    tipo: 'noticia',
    titulo: 'Paga tus contribuciones en línea sin recargo',
    resumen: 'Hasta el 31 de octubre, los pagos web de contribuciones y derechos de aseo no pagan comisión.',
    fechaTexto: 'Campaña octubre 2026',
    dia: '31',
    mes: 'Oct',
    textoEnlace: 'Ir a pagar',
    ruta: '/deudas',
    tema: 1
  },
  {
    id: 2,
    tipo: 'evento',
    titulo: 'Feria de servicios municipales en Central Park',
    resumen: 'Resuelve tus trámites en un solo lugar: patentes, permisos, pagos y más, con atención presencial.',
    fechaTexto: 'Sábado 7 de noviembre · 10:00 a 17:00 · Gran Explanada',
    dia: '07',
    mes: 'Nov',
    textoEnlace: 'Ver programa',
    tema: 2
  },
  {
    id: 3,
    tipo: 'noticia',
    titulo: 'Repactación de multas con convenio de pago',
    resumen: 'Divide tus multas de tránsito vencidas en cuotas sin intereses adicionales.',
    fechaTexto: 'Disponible para vecinos con deudas vencidas',
    textoEnlace: 'Revisar mis deudas',
    ruta: '/deudas',
    tema: 3
  },
  {
    id: 4,
    tipo: 'evento',
    titulo: 'Renovación de patentes comerciales 2027',
    resumen: 'Último plazo para renovar la patente del segundo semestre sin multa por atraso.',
    fechaTexto: 'Lunes 30 de noviembre · trámite en línea',
    dia: '30',
    mes: 'Nov',
    textoEnlace: 'Pagar patente',
    ruta: '/deudas',
    tema: 4
  }
];

@Injectable({ providedIn: 'root' })
export class NoticiasService {

  private readonly noticias$ = new BehaviorSubject<Noticia[]>(NOTICIAS_SEMILLA);

  listar(): Observable<Noticia[]> {
    return this.noticias$.asObservable();
  }

  listarEventos(): Observable<Noticia[]> {
    return this.listar().pipe(
      map(noticias => noticias.filter(noticia => noticia.tipo === 'evento'))
    );
  }
}
