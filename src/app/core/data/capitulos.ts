import type { NombreIcono } from '../../shared/components/icono/icono';

/** Capítulos del curso: único lugar donde están sus nombres y descripciones. */
export interface CapituloInfo {
  id: string;
  titulo: string;
  descripcion: string;
  /** false mientras el capítulo no tenga documento en Firestore */
  disponible: boolean;
}

export const CAPITULOS: readonly CapituloInfo[] = [
  { id: '1', titulo: 'Ecuaciones Lineales', descripcion: 'Sistemas de ecuaciones, reducción por filas y formas escalonadas', disponible: true },
  { id: '2', titulo: 'Álgebra de Matrices', descripcion: 'Operaciones con matrices, inversas y particiones de matrices', disponible: true },
  { id: '3', titulo: 'Determinantes', descripcion: 'Introducción a los determinantes, propiedades y regla de Cramer', disponible: true },
  { id: '4', titulo: 'Espacios Vectoriales', descripcion: 'Subespacios, espacios nulos, bases, dimensión y rango', disponible: false },
];

/** Valor que se guarda cuando el estudiante no sabe de qué capítulo es el ejercicio. */
export const CAPITULO_NO_SEGURO = '0';

/** «Capítulo 1: Ecuaciones Lineales» a partir del id guardado en la solicitud. */
export function nombreCapitulo(id: string): string {
  if (id === CAPITULO_NO_SEGURO) return 'Capítulo no indicado';
  const capitulo = CAPITULOS.find(c => c.id === id);
  return capitulo ? `Capítulo ${capitulo.id}: ${capitulo.titulo}` : `Capítulo ${id}`;
}

/** Icono de cada capítulo en su banner. */
export const ICONO_CAPITULO: Record<string, NombreIcono> = {
  '1': 'sistema', '2': 'matriz', '3': 'determinante', '4': 'vectores',
};

/** Icono y descripción corta de cada subtema (van junto al título, fuera de la tarjeta). */
export const INFO_SUBTEMAS: Partial<Record<string, { icono: NombreIcono; descripcion: string }>> = {
  '1.1': { icono: 'sistema', descripcion: 'Qué es un sistema lineal, su matriz aumentada y las dos preguntas fundamentales' },
  '1.2': { icono: 'filas', descripcion: 'Pivotes, forma escalonada y el algoritmo de reducción por filas' },
  '1.3': { icono: 'vector', descripcion: 'Vectores en ℝⁿ, combinaciones lineales y el conjunto generado' },
  '1.4': { icono: 'axb', descripcion: 'El producto Ax y cuándo la ecuación tiene solución para todo b' },
  '1.5': { icono: 'solucion', descripcion: 'Sistemas homogéneos y la solución en forma vectorial paramétrica' },
  '1.6': { icono: 'red', descripcion: 'Redes, balanceo de ecuaciones químicas y otros modelos' },
  '1.7': { icono: 'vectores', descripcion: 'Cuándo un conjunto de vectores es linealmente independiente' },
  '1.8': { icono: 'transformacion', descripcion: 'Transformaciones matriciales y lineales de ℝⁿ en ℝᵐ' },
  '1.9': { icono: 'matriz', descripcion: 'La matriz estándar y las transformaciones sobre y uno a uno' },
  '2.1': { icono: 'matriz', descripcion: 'Suma, múltiplo escalar, producto y transpuesta' },
  '2.2': { icono: 'inversa', descripcion: 'Cuándo existe A⁻¹ y cómo calcularla con [A | I]' },
  '2.3': { icono: 'inversa', descripcion: 'El teorema de la matriz invertible' },
  '2.4': { icono: 'bloques', descripcion: 'Operar con matrices divididas en bloques' },
  '2.5': { icono: 'lu', descripcion: 'La factorización LU y cómo usarla para resolver sistemas' },
  '2.8': { icono: 'vectores', descripcion: 'Subespacios, espacio columna y espacio nulo' },
  '3.1': { icono: 'determinante', descripcion: 'El determinante por expansión de cofactores' },
  '3.2': { icono: 'determinante', descripcion: 'Cómo cambia el determinante con las operaciones de fila' },
  '3.3': { icono: 'volumen', descripcion: 'Regla de Cramer, áreas y volúmenes' },
};
