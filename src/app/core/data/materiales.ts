/**
 * Materiales del curso en Google Drive (cuenta oficial de IPT).
 * Copia de Desktop/ingenieria-para-todos/materiales.txt; cuando exista el script de carga,
 * estos enlaces vivirán en Firestore y este archivo se borrará.
 */
export type TipoMaterial = 'diapositivas' | 'solucionario' | 'ejercicios';

export interface Material {
  tipo: TipoMaterial;
  /** '1-4' (varios capítulos), '1' (un capítulo) o '1.1' (una sección) */
  alcance: string;
  titulo: string;
  url: string;
}

export const MATERIALES: readonly Material[] = [
  { tipo: 'diapositivas', alcance: '1-4', titulo: 'Diapositivas de Álgebra Lineal', url: 'https://drive.google.com/file/d/1PRoS24G5N5UbOOjRsnLoCpr6iMp7Np3c/view' },
  { tipo: 'solucionario', alcance: '1', titulo: 'Solucionario del capítulo 1', url: 'https://drive.google.com/file/d/1oY_RQjDNshmP4uI0qh-wLbwIj34Ph7tq/view' },
  { tipo: 'ejercicios', alcance: '1.1', titulo: 'Ejercicios propuestos 1.1', url: 'https://drive.google.com/file/d/14-371cNCsGcy7l2NaqEiZmmvXf4Bt1YH/view' },
  { tipo: 'ejercicios', alcance: '1.2', titulo: 'Ejercicios propuestos 1.2', url: 'https://drive.google.com/file/d/14cQ9F3hIco3zB_OdFA5TvpR6mxiGQQn_/view' },
];

/** Materiales de un capítulo: los suyos, los de sus secciones y los que abarcan varios capítulos. */
export function materialesDelCapitulo(id: string): Material[] {
  return MATERIALES.filter(m => {
    if (m.alcance === id || m.alcance.startsWith(id + '.')) return true;
    const rango = m.alcance.match(/^(\d+)-(\d+)$/);
    return !!rango && +id >= +rango[1] && +id <= +rango[2];
  });
}

export const CANAL_YOUTUBE = 'https://www.youtube.com/@IngenieriaParaTodosOficial';
