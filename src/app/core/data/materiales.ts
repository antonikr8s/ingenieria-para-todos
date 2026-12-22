/**
 * Materiales del curso en Google Drive. Todos los enlaces están en Firestore y se editan en Tutor → Contenido:
 * diapositivas y solucionario en cada capítulo, y ejercicios (pdfUrl) en cada subtema.
 */
export interface Material {
  titulo: string;
  /** Nombre del capítulo o del subtema al que pertenece */
  alcance: string;
  url: string;
}

export const CANAL_YOUTUBE = 'https://www.youtube.com/@IngenieriaParaTodosOficial';

const ENLACE = /^https?:\/\/\S+$/;

/** El enlace sin espacios, o null si está vacío o es un texto de relleno («descargar») */
export function enlaceDrive(url: string | undefined): string | null {
  const u = (url ?? '').trim();
  return ENLACE.test(u) ? u : null;
}

export type EstadoCampo = { tipo: 'vacio' | 'ok' | 'aviso' | 'error'; texto: string };

/** Revisa el enlace de un PDF mientras el tutor lo escribe */
export function revisarPdf(url: string, boton = 'Ejercicios (PDF)'): EstadoCampo {
  const u = url.trim();
  if (!u) return { tipo: 'vacio', texto: 'Vacío: el botón no se muestra' };
  if (!/^https:\/\/\S+$/.test(u)) return { tipo: 'error', texto: 'Debe ser un enlace que empiece con https://' };
  return { tipo: 'ok', texto: `El botón «${boton}» se muestra` };
}
