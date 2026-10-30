/**
 * Noticia o evento municipal que se muestra en el carrusel del inicio
 * y en la sección de próximos vencimientos.
 */
export type TipoNoticia = 'noticia' | 'evento';

export interface Noticia {
  id: number;
  tipo: TipoNoticia;
  titulo: string;
  resumen: string;
  fechaTexto: string;
  dia?: string;
  mes?: string;
  textoEnlace: string;
  ruta?: string;
  tema: number;
}
