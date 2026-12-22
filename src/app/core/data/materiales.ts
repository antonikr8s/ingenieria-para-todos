/**
 * Materiales de capítulos completos en Google Drive (cuenta oficial de IPT).
 * Los ejercicios de cada subtema NO van aquí: están en Firestore (pdfUrl) y se editan en Tutor → Contenido.
 */
export type TipoMaterial = 'diapositivas' | 'solucionario' | 'ejercicios';

export interface Material {
  tipo: TipoMaterial;
  /** '1-4' (varios capítulos), '1' (un capítulo) o '1.1' (un subtema) */
  alcance: string;
  titulo: string;
  url: string;
}

export const MATERIALES: readonly Material[] = [
  { tipo: 'diapositivas', alcance: '1-4', titulo: 'Diapositivas de Álgebra Lineal', url: 'https://drive.google.com/file/d/1PRoS24G5N5UbOOjRsnLoCpr6iMp7Np3c/view' },
  { tipo: 'solucionario', alcance: '1', titulo: 'Solucionario del capítulo 1', url: 'https://drive.google.com/file/d/1oY_RQjDNshmP4uI0qh-wLbwIj34Ph7tq/view' },
];

/** Materiales de un capítulo: los suyos y los que abarcan varios capítulos. */
export function materialesDelCapitulo(id: string): Material[] {
  return MATERIALES.filter(m => {
    if (m.alcance === id) return true;
    const rango = m.alcance.match(/^(\d+)-(\d+)$/);
    return !!rango && +id >= +rango[1] && +id <= +rango[2];
  });
}

export const CANAL_YOUTUBE = 'https://www.youtube.com/@IngenieriaParaTodosOficial';
