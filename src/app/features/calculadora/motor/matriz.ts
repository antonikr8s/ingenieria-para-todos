import { Fraccion } from './fraccion';

export type Matriz = Fraccion[][];

/** Un paso del desarrollo. Los pasos seguidos con el mismo «grupo» se pueden juntar en uno solo. */
export interface Paso {
  titulo: string;
  /** Texto con fórmulas entre $…$ */
  texto?: string[];
  /** Operación de fila en LaTeX: F_2 \to F_2 - 2F_1 */
  operacion?: string;
  latex?: string;
  grupo?: string;
}

export interface Reduccion {
  matriz: Matriz;
  pivotes: { fila: number; columna: number }[];
  pasos: Paso[];
  intercambios: number;
}

export const desde = (filas: (number | string)[][]): Matriz =>
  filas.map(f => f.map(x => {
    const v = Fraccion.leer(String(x));
    if (!v) throw new Error(`Número inválido: ${x}`);
    return v;
  }));

export const identidad = (n: number): Matriz =>
  Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? Fraccion.UNO : Fraccion.CERO)));

export const copiar = (a: Matriz): Matriz => a.map(f => [...f]);
export const columna = (a: Matriz, j: number): Fraccion[] => a.map(f => f[j]);
export const columnas = (a: Matriz, desdeCol: number, hastaCol: number): Matriz => a.map(f => f.slice(desdeCol, hastaCol));
export const transponer = (a: Matriz): Matriz => a[0].map((_, j) => columna(a, j));
export const unir = (a: Matriz, b: Matriz): Matriz => a.map((f, i) => [...f, ...b[i]]);
export const iguales = (a: Matriz, b: Matriz) => a.length === b.length && a.every((f, i) => f.length === b[i].length && f.every((x, j) => x.igual(b[i][j])));

export const productoPunto = (u: Fraccion[], v: Fraccion[]) => u.reduce((s, x, i) => s.mas(x.por(v[i])), Fraccion.CERO);
export const multiplicar = (a: Matriz, b: Matriz): Matriz => a.map(f => b[0].map((_, j) => productoPunto(f, columna(b, j))));

export const menor = (a: Matriz, i: number, j: number): Matriz =>
  a.filter((_, k) => k !== i).map(f => f.filter((_, k) => k !== j));

// ---------- LaTeX ----------

export interface OpcionesLatex {
  /** Dibuja una línea vertical después de esta columna (matriz aumentada) */
  linea?: number;
  /** Casillas que se pintan de azul: «fila,columna» */
  marcadas?: Set<string>;
  /** Delimitador: corchetes (matriz) o barras (determinante) */
  borde?: 'corchetes' | 'barras';
}

export function matrizLatex(a: Matriz, o: OpcionesLatex = {}): string {
  const n = a[0]?.length ?? 0;
  const formato = Array.from({ length: n }, (_, j) => 'r' + (o.linea === j + 1 && j + 1 < n ? '|' : '')).join('');
  // Las fracciones necesitan un poco más de alto para que no se toquen
  const alto = a.some(f => f.some(x => x.d !== 1n)) ? '\\\\[4pt] ' : '\\\\ ';
  const cuerpo = a
    .map((f, i) => f.map((x, j) => (o.marcadas?.has(`${i},${j}`) ? `\\colorbox{#bfdbfe}{$${x.latex}$}` : x.latex)).join(' & '))
    .join(alto);
  const [abre, cierra] = o.borde === 'barras' ? ['|', '|'] : ['[', ']'];
  return `\\left${abre}\\begin{array}{${formato}}${cuerpo}\\end{array}\\right${cierra}`;
}

export const vectorLatex = (v: Fraccion[]) => matrizLatex(v.map(x => [x]));

/** Suma de términos: [[2,'x_1'],[-1,'x_2']] → 2x_1 - x_2 */
export function sumaLatex(terminos: [Fraccion, string][]): string {
  const partes = terminos.filter(([c]) => !c.esCero);
  if (!partes.length) return '0';
  return partes
    .map(([c, s], i) => {
      const abs = c.abs();
      const cuerpo = !s ? abs.latex : abs.esUno ? s : abs.latex + s;
      return i === 0 ? (c.esNegativa ? '-' : '') + cuerpo : (c.esNegativa ? ' - ' : ' + ') + cuerpo;
    })
    .join('');
}

// ---------- Reducción por filas ----------

export interface OpcionesReduccion {
  /** Solo busca pivotes en las primeras columnas (deja fuera b, I, …) */
  columnasPivote?: number;
  /** true: Gauss-Jordan (forma reducida). false: solo hacia abajo (forma escalonada) */
  reducida?: boolean;
  linea?: number;
}

export function reducir(a: Matriz, o: OpcionesReduccion = {}): Reduccion {
  const m = copiar(a);
  const filas = m.length;
  const cols = o.columnasPivote ?? m[0].length;
  const reducida = o.reducida ?? true;
  const pasos: Paso[] = [];
  const pivotes: Reduccion['pivotes'] = [];
  let intercambios = 0;
  const foto = (marcadas: string[]) => matrizLatex(m, { linea: o.linea, marcadas: new Set(marcadas) });

  for (let c = 0, r = 0; c < cols && r < filas; c++) {
    const p = m.findIndex((f, i) => i >= r && !f[c].esCero);
    if (p < 0) continue;
    const grupo = `Columna ${c + 1}: pivote en la fila ${r + 1}`;

    if (p !== r) {
      [m[r], m[p]] = [m[p], m[r]];
      intercambios++;
      pasos.push({
        titulo: `Intercambiar las filas ${r + 1} y ${p + 1}`,
        texto: ['La posición pivote tiene un 0: se sube una fila que no lo tenga'],
        operacion: `F_{${r + 1}} \\leftrightarrow F_{${p + 1}}`, latex: foto([`${r},${c}`]), grupo,
      });
    }

    if (reducida && !m[r][c].esUno) {
      const k = Fraccion.UNO.entre(m[r][c]);
      m[r] = m[r].map(x => x.por(k));
      pasos.push({
        titulo: `Convertir en 1 el pivote de la fila ${r + 1}`,
        operacion: `F_{${r + 1}} \\to ${k.igual(Fraccion.UNO.opuesto()) ? '-' : k.latex + '\\,'}F_{${r + 1}}`,
        latex: foto([`${r},${c}`]), grupo,
      });
    }

    for (let i = reducida ? 0 : r + 1; i < filas; i++) {
      if (i === r || m[i][c].esCero) continue;
      const k = m[i][c].entre(m[r][c]).opuesto();
      m[i] = m[i].map((x, j) => x.mas(k.por(m[r][j])));
      pasos.push({
        titulo: `Hacer 0 en la fila ${i + 1}, columna ${c + 1}`,
        operacion: `F_{${i + 1}} \\to ${sumaLatex([[Fraccion.UNO, `F_{${i + 1}}`], [k, `F_{${r + 1}}`]])}`,
        latex: foto([`${r},${c}`, `${i},${c}`]), grupo,
      });
    }

    pivotes.push({ fila: r, columna: c });
    r++;
  }
  return { matriz: m, pivotes, pasos, intercambios };
}

/** Junta los pasos seguidos de un mismo grupo: todas las operaciones y la matriz final */
export function agruparPasos(pasos: Paso[]): Paso[] {
  const salida: Paso[] = [];
  let anterior: string | undefined;
  for (const p of pasos) {
    const ultimo = salida[salida.length - 1];
    if (p.grupo && p.grupo === anterior && ultimo) {
      ultimo.operacion = [ultimo.operacion, p.operacion].filter(Boolean).join(' \\\\ ');
      ultimo.latex = p.latex ?? ultimo.latex;
    } else {
      salida.push({ ...p, titulo: p.grupo ?? p.titulo, texto: p.grupo ? undefined : p.texto });
    }
    anterior = p.grupo;
  }
  return salida.map(p => (p.operacion?.includes('\\\\') ? { ...p, operacion: `\\begin{gathered}${p.operacion}\\end{gathered}` } : p));
}

// ---------- Determinantes ----------

export function determinante(a: Matriz): Fraccion {
  const r = reducir(a, { reducida: false });
  if (r.pivotes.length < a.length) return Fraccion.CERO;
  const producto = r.matriz.reduce((p, f, i) => p.por(f[i]), Fraccion.UNO);
  return r.intercambios % 2 ? producto.opuesto() : producto;
}

/** Base del espacio nulo a partir de la forma reducida: un vector por variable libre */
export function baseNulo(reducida: Matriz, pivotes: Reduccion['pivotes'], n: number): { libre: number; vector: Fraccion[] }[] {
  const conPivote = new Map(pivotes.map(p => [p.columna, p.fila]));
  return Array.from({ length: n }, (_, j) => j)
    .filter(j => !conPivote.has(j))
    .map(libre => ({
      libre,
      vector: Array.from({ length: n }, (_, j) => {
        if (j === libre) return Fraccion.UNO;
        const fila = conPivote.get(j);
        return fila === undefined ? Fraccion.CERO : reducida[fila][libre].opuesto();
      }),
    }));
}
