import katex from 'katex';
import { HERRAMIENTAS, HERRAMIENTA_DE_SUBTEMA } from '../../../core/data/herramientas';
import { factorizarLU } from './capitulo-2';
import { Fraccion } from './fraccion';
import { MOTOR } from './indice';
import { Matriz, agruparPasos, columnas, desde, determinante, baseNulo, identidad, iguales, menor, multiplicar, reducir, unir } from './matriz';
import { leerSolucion } from './solucion';
import { Opciones, Resultado, Tamanos } from './tipos';

const texto = (m: Matriz) => m.map(f => f.map(String));

/** Números al azar pero siempre los mismos, para que un fallo se pueda repetir */
let semilla = 7;
const azar = (n: number) => { semilla = (semilla * 1103515245 + 12345) % 2147483648; return Math.floor((semilla / 2147483648) * n); };
const alAzar = (m: number, n: number): Matriz => Array.from({ length: m }, () => Array.from({ length: n }, () => (azar(3) ? Fraccion.de(azar(13) - 6, azar(6) ? 1 : azar(3) + 2) : Fraccion.CERO)));

/** Determinante por la definición, con otro método distinto al de la app */
const detLento = (a: Matriz): Fraccion => (a.length === 1 ? a[0][0] : a[0].reduce((s, x, j) => s.mas(x.por(detLento(menor(a, 0, j))).por(Fraccion.de(j % 2 ? -1 : 1))), Fraccion.CERO));

/** Dibuja todo con KaTeX en modo estricto: una fórmula mal escrita lanza error */
function dibujar(r: Resultado) {
  const f = (l: string) => katex.renderToString(l, { throwOnError: true, strict: 'error', displayMode: true });
  for (const p of [...r.pasos, ...agruparPasos(r.pasos)]) {
    if (p.latex) f(p.latex);
    if (p.operacion) f(p.operacion);
  }
  for (const t of [...r.respuesta, ...r.pasos.flatMap(p => p.texto ?? [])]) {
    for (const m of t.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+)\$/g)) f(m[1] ?? m[2]);
    expect(t.endsWith('.')).toBe(false);
  }
}

describe('Fracción', () => {
  it('lee enteros, decimales y fracciones y las simplifica', () => {
    const lee = (t: string) => Fraccion.leer(t)?.toString() ?? null;
    expect(['-3', '0.5', '0,25', '6/4', '-1.5/2', '3/-6', '', ' 7 ', '.5', '−2'].map(lee)).toEqual(['-3', '1/2', '1/4', '3/2', '-3/4', '-1/2', '0', '7', '1/2', '-2']);
    expect(['a', '1/0', '1/2/3', '--1', '-', '.', '1/', '2x'].map(lee)).toEqual(Array(8).fill(null));
    expect(Fraccion.de(1, 3).mas(Fraccion.de(1, 6)).toString()).toBe('1/2');
  });
});

describe('Resultados conocidos', () => {
  const sistema = (a: (number | string)[][]) => MOTOR['sistemas'].resolver({ A: desde(a) }, {}, {});

  it('resuelve los tres tipos de sistema', () => {
    expect(sistema([[1, 4, 3, 7], [2, 4, 5, 9], [2, -7, -2, 4]]).respuesta).toEqual(['$x_{1} = \\frac{104}{17}$', '$x_{2} = \\frac{30}{17}$', '$x_{3} = -\\frac{35}{17}$']);
    expect(sistema([[1, -2, 1, 0], [0, 2, -8, 8], [-4, 5, 9, -9]]).respuesta).toEqual(['$x_{1} = 29$', '$x_{2} = 16$', '$x_{3} = 3$']);
    const infinitas = sistema([[0, 3, -6, 6, 4, -5], [3, -7, 8, -5, 8, 9], [3, -9, 12, -9, 6, 15]]);
    expect(infinitas.respuesta.slice(0, 5)).toEqual(['$x_{1} = -24 + 2x_{3} - 3x_{4}$', '$x_{2} = -7 + 2x_{3} - 2x_{4}$', '$x_{3}$ es libre', '$x_{4}$ es libre', '$x_{5} = 4$']);
    expect(sistema([[0, 1, -4, 8], [2, -3, 2, 1], [5, -8, 7, 1]]).titulo).toContain('no tiene solución');
  });

  it('inversa, determinante, LU y cambio de base', () => {
    const inv = columnas(reducir(unir(desde([[0, 1, 2], [1, 0, 3], [4, -3, 8]]), identidad(3)), { columnasPivote: 3 }).matriz, 3, 6);
    expect(texto(inv)).toEqual([['-9/2', '7', '-3/2'], ['-2', '4', '-1'], ['3/2', '-2', '1/2']]);
    expect(determinante(desde([[2, -8, 6, 8], [3, -9, 5, 10], [-3, 0, 1, -2], [1, -4, 0, 6]])).toString()).toBe('-36');
    const { L, U } = factorizarLU(desde([[3, -7, -2, 2], [-3, 5, 1, 0], [6, -4, 0, -5], [-9, 5, -5, 12]]));
    expect(texto(L)).toEqual([['1', '0', '0', '0'], ['-1', '1', '0', '0'], ['2', '-5', '1', '0'], ['-3', '8', '3', '1']]);
    expect(texto(U)).toEqual([['3', '-7', '-2', '2'], ['0', '-2', '-1', '2'], ['0', '0', '-1', '1'], ['0', '0', '0', '-1']]);
    const cambio = MOTOR['cambio-base'].resolver({ B: desde([[-9, -5], [1, -1]]), C: desde([[1, 3], [-4, -5]]) }, {}, {});
    expect(cambio.respuesta[0]).toContain('6 & 4\\\\ -5 & -3');
  });

  it('avisa cuando no hay inversa, no se puede usar Cramer o no hay base', () => {
    const singular = desde([[1, 2], [2, 4]]);
    expect(MOTOR['inversa'].resolver({ A: singular }, {}, {}).tono).toBe('aviso');
    expect(MOTOR['adjunta'].resolver({ A: singular }, {}, {}).tono).toBe('aviso');
    expect(MOTOR['cramer'].resolver({ A: desde([[1, 2, 3], [2, 4, 6]]) }, {}, {}).tono).toBe('aviso');
    expect(MOTOR['coordenadas'].resolver({ A: desde([[1, 2, 3], [2, 4, 6]]) }, {}, {}).tono).toBe('aviso');
  });
});

describe('Matrices al azar', () => {
  it('cumplen sus propiedades', () => {
    for (let v = 0; v < 150; v++) {
      const n = 2 + azar(3);
      const A = alAzar(n, n);
      const d = determinante(A);
      expect(d.igual(detLento(A))).toBe(true);

      const r = reducir(unir(A, identidad(n)), { columnasPivote: n });
      expect(r.pivotes.length === n).toBe(!d.esCero);
      if (!d.esCero) expect(iguales(multiplicar(A, columnas(r.matriz, n, 2 * n)), identidad(n))).toBe(true);

      const B = alAzar(2 + azar(3), 2 + azar(4));
      const lu = factorizarLU(B);
      expect(iguales(multiplicar(lu.P, B), multiplicar(lu.L, lu.U))).toBe(true);

      const rb = reducir(B);
      for (const x of baseNulo(rb.matriz, rb.pivotes, B[0].length)) expect(multiplicar(B, x.vector.map(y => [y])).every(f => f[0].esCero)).toBe(true);

      const k = B[0].length - 1;
      const s = leerSolucion(reducir(B, { columnasPivote: k }), k);
      if (s.tipo !== 'ninguna') expect(iguales(multiplicar(columnas(B, 0, k), s.particular.map(x => [x])), columnas(B, k, k + 1))).toBe(true);
      else expect(reducir(B).pivotes.length).toBe(reducir(columnas(B, 0, k)).pivotes.length + 1);
    }
  });
});

describe('Todas las herramientas', () => {
  it('cada tarjeta y cada botón de los capítulos tiene su cálculo', () => {
    expect(HERRAMIENTAS.map(h => h.id).sort()).toEqual(Object.keys(MOTOR).sort());
    for (const id of Object.values(HERRAMIENTA_DE_SUBTEMA)) expect(MOTOR[id!]).toBeTruthy();
  });

  for (const id of Object.keys(MOTOR)) {
    it(`${id}: ejemplos, opciones y tamaños dibujan bien sus fórmulas`, () => {
      const h = MOTOR[id];
      for (const e of h.ejemplos) {
        const datos = Object.fromEntries(Object.entries(e.valores).map(([k, m]) => [k, desde(m)]));
        const o: Opciones = e.opciones ?? {};
        for (const x of h.entradas(e.tamanos, o)) expect([datos[x.clave].length, datos[x.clave][0].length]).toEqual([x.filas, x.columnas]);
        dibujar(h.resolver(datos, o, e.tamanos));
      }
      // Cada opción con el tamaño mínimo, el inicial y el máximo, con ceros y al azar
      const primera = h.opciones?.({ n: 3 }) ?? [];
      const combinaciones: Opciones[] = primera.length ? primera[0].valores.flatMap(v => (primera[1]?.valores ?? [{ valor: '' }]).map(w => ({ [primera[0].clave]: v.valor, ...(primera[1] ? { [primera[1].clave]: w.valor } : {}) }))) : [{}];
      for (const o of combinaciones) {
        for (const cual of ['min', 'inicial', 'max'] as const) {
          const t: Tamanos = Object.fromEntries(h.tamanos(o).map(x => [x.clave, x[cual]]));
          for (const cero of [true, false]) {
            const datos = Object.fromEntries(h.entradas(t, o).map(x => [x.clave, cero ? Array.from({ length: x.filas }, () => Array(x.columnas).fill(Fraccion.CERO)) : alAzar(x.filas, x.columnas)]));
            dibujar(h.resolver(datos, o, t));
          }
        }
      }
    }, 20000);
  }
});
