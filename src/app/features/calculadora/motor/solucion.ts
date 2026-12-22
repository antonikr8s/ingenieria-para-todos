import { Fraccion } from './fraccion';
import { Matriz, Reduccion, baseNulo, columnas, sumaLatex, vectorLatex } from './matriz';

export const variable = (j: number, letra = 'x') => `${letra}_{${j + 1}}`;

/** «1», «1 y 2» o «1, 2 y 3» */
export const lista = (x: (string | number)[]) =>
  x.length < 2 ? `${x[0] ?? ''}` : `${x.slice(0, -1).join(', ')} y ${x[x.length - 1]}`;

export interface Solucion {
  tipo: 'unica' | 'infinitas' | 'ninguna';
  /** Fila imposible (0 = algo distinto de 0) */
  filaImposible?: number;
  libres: number[];
  /** Una solución: la única, o la que sale con las variables libres en 0 */
  particular: Fraccion[];
  /** Cada variable en LaTeX: «x_1 = 2 - 3x_3» o «x_3 es libre» */
  general: string[];
  /** x = p + x_3 v_3 + … (solo con infinitas soluciones) */
  parametrica?: string;
}

/** Lee la solución de una matriz aumentada ya reducida, con n incógnitas y b en la última columna */
export function leerSolucion(r: Reduccion, n: number, letra = 'x', nombre = '\\mathbf{x}'): Solucion {
  const b = r.matriz.map(f => f[n]);
  const imposible = r.matriz.findIndex((f, i) => i >= r.pivotes.length && !f[n].esCero);
  const filaDe = new Map(r.pivotes.map(p => [p.columna, p.fila]));
  const libres = Array.from({ length: n }, (_, j) => j).filter(j => !filaDe.has(j));
  const particular = Array.from({ length: n }, (_, j) => (filaDe.has(j) ? b[filaDe.get(j)!] : Fraccion.CERO));
  if (imposible >= 0) return { tipo: 'ninguna', filaImposible: imposible, libres, particular, general: [] };

  const general = Array.from({ length: n }, (_, j) => {
    const fila = filaDe.get(j);
    if (fila === undefined) return `$${variable(j, letra)}$ es libre`;
    const terminos: [Fraccion, string][] = [[b[fila], ''], ...libres.map((l): [Fraccion, string] => [r.matriz[fila][l].opuesto(), variable(l, letra)])];
    return `$${variable(j, letra)} = ${sumaLatex(terminos)}$`;
  });
  if (!libres.length) return { tipo: 'unica', libres, particular, general };

  const nulo = baseNulo(columnas(r.matriz, 0, n), r.pivotes, n);
  const partes = nulo.map(v => `${variable(v.libre, letra)}${vectorLatex(v.vector)}`);
  if (particular.some(x => !x.esCero)) partes.unshift(vectorLatex(particular));
  return { tipo: 'infinitas', libres, particular, general, parametrica: `${nombre} = ${partes.join(' + ')}` };
}

/** Todas las casillas pivote, para marcarlas en la matriz final */
export const casillasPivote = (r: Reduccion) => new Set(r.pivotes.map(p => `${p.fila},${p.columna}`));

export const columnasPivote = (r: Reduccion) => r.pivotes.map(p => p.columna);

export const rangoTexto = (m: Matriz) => `${m.length} × ${m[0].length}`;
