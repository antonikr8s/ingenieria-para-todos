/** Capítulos del curso: único lugar donde están sus nombres y descripciones. */
export interface CapituloInfo {
  id: string;
  titulo: string;
  descripcion: string;
  /** false mientras el capítulo no tenga documento en Firestore */
  disponible: boolean;
  /** Cantidad de subtemas (se muestra en las tarjetas del inicio) */
  subtemas: number;
}

export const CAPITULOS: readonly CapituloInfo[] = [
  { id: '1', titulo: 'Ecuaciones Lineales', descripcion: 'Sistemas de ecuaciones, reducción por filas y formas escalonadas', disponible: true, subtemas: 9 },
  { id: '2', titulo: 'Álgebra de Matrices', descripcion: 'Operaciones con matrices, inversas y particiones de matrices', disponible: true, subtemas: 5 },
  { id: '3', titulo: 'Determinantes', descripcion: 'Introducción a los determinantes, propiedades y regla de Cramer', disponible: true, subtemas: 3 },
  { id: '4', titulo: 'Espacios Vectoriales', descripcion: 'Subespacios, espacios nulos, bases, dimensión y rango', disponible: false, subtemas: 0 },
];

/** Valor que se guarda cuando el estudiante no sabe de qué capítulo es el ejercicio. */
export const CAPITULO_NO_SEGURO = '0';

/** «Capítulo 1: Ecuaciones Lineales» a partir del id guardado en la solicitud. */
export function nombreCapitulo(id: string): string {
  if (id === CAPITULO_NO_SEGURO) return 'Capítulo no indicado';
  const capitulo = CAPITULOS.find(c => c.id === id);
  return capitulo ? `Capítulo ${capitulo.id}: ${capitulo.titulo}` : `Capítulo ${id}`;
}
