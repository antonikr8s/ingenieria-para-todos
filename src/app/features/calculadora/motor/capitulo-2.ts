import { Fraccion } from './fraccion';
import { Matriz, Paso, columnas, copiar, identidad, matrizLatex, multiplicar, reducir, sumaLatex, transponer, unir } from './matriz';
import { COLUMNAS, FILAS, inicio } from './capitulo-1';
import { casillasPivote } from './solucion';
import { Herramienta, Resultado, Tamano } from './tipos';

export const ORDEN: Tamano = { clave: 'n', nombre: 'Tamaño (n × n)', min: 2, max: 6, inicial: 3 };

const OPERACIONES = [
  { valor: 'producto', texto: 'Producto AB' }, { valor: 'suma', texto: 'Suma A + B' }, { valor: 'resta', texto: 'Resta A − B' },
  { valor: 'escalar', texto: 'Escalar kA' }, { valor: 'transpuesta', texto: 'Transpuesta' }, { valor: 'potencia', texto: 'Potencia de A' },
];

/** Una tarjeta por fila del resultado, con la cuenta de cada entrada */
function pasosProducto(a: Matriz, b: Matriz, nombre = 'c'): Paso[] {
  const c = multiplicar(a, b);
  return a.map((f, i) => ({
    titulo: `Fila ${i + 1} por cada columna`, grupo: undefined,
    latex: `\\begin{aligned}${c[i].map((x, j) => `${nombre}_{${i + 1}${j + 1}} &= ${f.map((y, k) => `${y.latexFactor}\\cdot ${b[k][j].latexFactor}`).join(' + ')} = ${x.latex}`).join(' \\\\[3pt] ')}\\end{aligned}`,
  }));
}

const operaciones: Herramienta = {
  ayuda: o => ({
    producto: 'Las columnas de A deben ser tantas como las filas de B',
    suma: 'A y B tienen el mismo tamaño', resta: 'A y B tienen el mismo tamaño',
    escalar: 'Escribe el número k y la matriz A', transpuesta: 'Escribe la matriz A',
    potencia: 'A debe ser cuadrada',
  })[o['op']] ?? '',
  opciones: () => [{ clave: 'op', nombre: 'Operación', valores: OPERACIONES }],
  tamanos: o => {
    if (o['op'] === 'producto') return [{ ...FILAS, nombre: 'Filas de A', inicial: 2 }, { ...COLUMNAS, nombre: 'Columnas de A = filas de B', inicial: 2 }, { clave: 'p', nombre: 'Columnas de B', min: 1, max: 6, inicial: 3 }];
    if (o['op'] === 'potencia') return [ORDEN, { clave: 'k', nombre: 'Exponente', min: 2, max: 6, inicial: 2 }];
    return [{ ...FILAS, inicial: 2 }, COLUMNAS];
  },
  entradas: (t, o) => {
    const A = { clave: 'A', nombre: 'Matriz A', filas: o['op'] === 'potencia' ? t['n'] : t['m'], columnas: t['n'] };
    if (o['op'] === 'producto') return [A, { clave: 'B', nombre: 'Matriz B', filas: t['n'], columnas: t['p'] }];
    if (o['op'] === 'suma' || o['op'] === 'resta') return [A, { ...A, clave: 'B', nombre: 'Matriz B' }];
    if (o['op'] === 'escalar') return [{ clave: 'k', nombre: 'Número k', filas: 1, columnas: 1 }, A];
    return [A];
  },
  ejemplos: [
    { nombre: 'Producto', opciones: { op: 'producto' }, tamanos: { m: 2, n: 2, p: 3 }, valores: { A: [[2, 3], [1, -5]], B: [[4, 3, 6], [1, -2, 3]] } },
    { nombre: 'Suma', opciones: { op: 'suma' }, tamanos: { m: 2, n: 3 }, valores: { A: [[4, 0, 5], [-1, 3, 2]], B: [[1, 1, 1], [3, 5, 7]] } },
    { nombre: 'Potencia', opciones: { op: 'potencia' }, tamanos: { n: 2, k: 3 }, valores: { A: [[1, 1], [1, 0]] } },
  ],
  resolver: ({ A, B, k }, o, t): Resultado => {
    const ok = (titulo: string, expresion: string, r: Matriz, pasos: Paso[]): Resultado =>
      ({ tono: 'ok', titulo, respuesta: [`$$${expresion} = ${matrizLatex(r)}$$`], pasos: [...pasos, { titulo: 'Resultado', latex: `${expresion} = ${matrizLatex(r)}` }] });
    const entradas = (f: (i: number, j: number) => string) =>
      `\\left[\\begin{array}{${'c'.repeat(A[0].length)}}${A.map((fila, i) => fila.map((_, j) => f(i, j)).join(' & ')).join(' \\\\[3pt] ')}\\end{array}\\right]`;

    switch (o['op']) {
      case 'suma':
      case 'resta': {
        const signo = o['op'] === 'suma' ? '+' : '-';
        const r = A.map((f, i) => f.map((x, j) => (signo === '+' ? x.mas(B[i][j]) : x.menos(B[i][j]))));
        return ok(signo === '+' ? 'Suma' : 'Resta', `A ${signo} B`, r, [
          inicio('Matrices', `A = ${matrizLatex(A)} \\qquad B = ${matrizLatex(B)}`),
          { titulo: `${signo === '+' ? 'Sumar' : 'Restar'} entrada por entrada`, latex: entradas((i, j) => `${A[i][j].latex} ${signo} ${B[i][j].latexFactor}`) },
        ]);
      }
      case 'escalar': {
        const c = k[0][0];
        return ok('Escalar por matriz', `${c.latexFactor}A`, A.map(f => f.map(x => x.por(c))), [
          inicio('Matriz A', matrizLatex(A)),
          { titulo: `Multiplicar cada entrada por ${c}`, latex: entradas((i, j) => `${c.latexFactor}\\cdot ${A[i][j].latexFactor}`) },
        ]);
      }
      case 'transpuesta':
        return ok('Transpuesta', 'A^T', transponer(A), [
          inicio('Matriz A', matrizLatex(A)),
          { titulo: 'Las filas pasan a ser columnas', texto: ['La fila 1 de A es la columna 1 de $A^T$, y así con todas'] },
        ]);
      case 'potencia': {
        const pasos: Paso[] = [inicio('Matriz A', matrizLatex(A))];
        let r = A;
        for (let e = 2; e <= t['k']; e++) {
          const antes = r;
          r = multiplicar(r, A);
          pasos.push({ titulo: `Calcular A a la ${e}`, latex: `A^{${e}} = ${e === 2 ? 'A' : `A^{${e - 1}}`}A = ${matrizLatex(antes)}${matrizLatex(A)} = ${matrizLatex(r)}` });
        }
        return { tono: 'ok', titulo: `Potencia ${t['k']} de A`, respuesta: [`$$A^{${t['k']}} = ${matrizLatex(r)}$$`], pasos };
      }
      default:
        return ok('Producto AB', 'AB', multiplicar(A, B), [
          inicio('Plantear el producto', `${matrizLatex(A)}${matrizLatex(B)}`, [`A es ${A.length} × ${A[0].length} y B es ${B.length} × ${B[0].length}: AB es ${A.length} × ${B[0].length}`]),
          ...pasosProducto(A, B),
        ]);
    }
  },
};

export const EJEMPLO_INVERTIBLE = [[0, 1, 2], [1, 0, 3], [4, -3, 8]];

const inversa: Herramienta = {
  ayuda: () => 'Escribe una matriz cuadrada',
  tamanos: () => [ORDEN],
  entradas: t => [{ clave: 'A', nombre: 'Matriz A', filas: t['n'], columnas: t['n'] }],
  ejemplos: [
    { nombre: 'Invertible 3 × 3', tamanos: { n: 3 }, valores: { A: EJEMPLO_INVERTIBLE } },
    { nombre: 'Invertible 2 × 2', tamanos: { n: 2 }, valores: { A: [[3, 4], [5, 6]] } },
    { nombre: 'No invertible', tamanos: { n: 3 }, valores: { A: [[1, -2, 1], [4, -7, 3], [-2, 6, -4]] } },
  ],
  resolver: ({ A }) => {
    const n = A.length;
    const r = reducir(unir(A, identidad(n)), { columnasPivote: n, linea: n });
    const pasos: Paso[] = [inicio('Formar [A | I]', matrizLatex(unir(A, identidad(n)), { linea: n }), ['Se reduce por filas hasta que a la izquierda quede la identidad']), ...r.pasos];
    if (r.pivotes.length < n) {
      return { tono: 'aviso', titulo: 'A no tiene inversa (es singular)', respuesta: [`Solo hay ${r.pivotes.length} de ${n} pivotes: a la izquierda no se puede llegar a la identidad`], pasos };
    }
    const inv = columnas(r.matriz, n, 2 * n);
    pasos.push({ titulo: 'Comprobar que el producto da la identidad', latex: `A A^{-1} = ${matrizLatex(A)}${matrizLatex(inv)} = ${matrizLatex(multiplicar(A, inv))}` });
    return { tono: 'ok', titulo: 'Matriz inversa', respuesta: [`$$A^{-1} = ${matrizLatex(inv)}$$`], pasos };
  },
};

const invertible: Herramienta = {
  ayuda: () => 'Escribe una matriz cuadrada',
  tamanos: () => [ORDEN],
  entradas: t => [{ clave: 'A', nombre: 'Matriz A', filas: t['n'], columnas: t['n'] }],
  ejemplos: [
    { nombre: 'Sí es invertible', tamanos: { n: 3 }, valores: { A: [[1, 0, -2], [3, 1, -2], [-5, -1, 9]] } },
    { nombre: 'No es invertible', tamanos: { n: 3 }, valores: { A: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] } },
  ],
  resolver: ({ A }) => {
    const n = A.length;
    const r = reducir(A, { reducida: false });
    const si = r.pivotes.length === n;
    const no = si ? '' : 'no ';
    const condiciones = [
      `A ${no}es equivalente por filas a la identidad`,
      `A ${no}tiene ${n} posiciones pivote`,
      si ? '$A\\mathbf{x} = \\mathbf{0}$ solo tiene la solución trivial' : '$A\\mathbf{x} = \\mathbf{0}$ tiene soluciones distintas de la trivial',
      `Las columnas de A ${si ? 'son linealmente independientes' : 'son linealmente dependientes'}`,
      `La transformación $\\mathbf{x} \\mapsto A\\mathbf{x}$ ${no}es uno a uno`,
      `$A\\mathbf{x} = \\mathbf{b}$ ${no}tiene solución para todo b`,
      `Las columnas de A ${no}generan $\\mathbb{R}^{${n}}$`,
      `$A^T$ ${no}es invertible`,
      si ? '$\\det A \\neq 0$' : '$\\det A = 0$',
    ];
    return {
      tono: si ? 'ok' : 'aviso', titulo: si ? 'A es invertible' : 'A no es invertible',
      respuesta: ['Por el teorema de la matriz invertible, todo esto se cumple a la vez:', ...condiciones.map(c => `• ${c}`)],
      pasos: [
        inicio('Matriz A', matrizLatex(A)), ...r.pasos,
        { titulo: 'Contar los pivotes', texto: [`Hay ${r.pivotes.length} ${r.pivotes.length === 1 ? 'pivote' : 'pivotes'} y se necesitan ${n}`], latex: matrizLatex(r.matriz, { marcadas: casillasPivote(r) }) },
      ],
    };
  },
};

/** A = LU (o PA = LU). L guarda los multiplicadores de cada operación */
export function factorizarLU(A: Matriz): { P: Matriz; L: Matriz; U: Matriz; pasos: Paso[]; intercambios: number } {
  const m = A.length;
  const U = copiar(A);
  const L = identidad(m);
  const P = identidad(m);
  const pasos: Paso[] = [];
  let intercambios = 0;
  for (let c = 0, r = 0; c < A[0].length && r < m; c++) {
    const p = U.findIndex((f, i) => i >= r && !f[c].esCero);
    if (p < 0) continue;
    const grupo = `Columna ${c + 1}: pivote en la fila ${r + 1}`;
    if (p !== r) {
      [U[r], U[p]] = [U[p], U[r]];
      [P[r], P[p]] = [P[p], P[r]];
      for (let j = 0; j < r; j++) [L[r][j], L[p][j]] = [L[p][j], L[r][j]];
      intercambios++;
      pasos.push({ titulo: `Intercambiar las filas ${r + 1} y ${p + 1}`, texto: ['El pivote es 0: el intercambio se guarda en la matriz P'], operacion: `F_{${r + 1}} \\leftrightarrow F_{${p + 1}}`, latex: matrizLatex(U), grupo });
    }
    for (let i = r + 1; i < m; i++) {
      if (U[i][c].esCero) continue;
      const k = U[i][c].entre(U[r][c]);
      U[i] = U[i].map((x, j) => x.menos(k.por(U[r][j])));
      L[i][r] = k;
      pasos.push({
        titulo: `Hacer 0 en la fila ${i + 1}, columna ${c + 1}`,
        texto: [`El multiplicador se guarda en L: $\\ell_{${i + 1}${r + 1}} = ${k.latex}$`],
        operacion: `F_{${i + 1}} \\to ${sumaLatex([[Fraccion.UNO, `F_{${i + 1}}`], [k.opuesto(), `F_{${r + 1}}`]])}`,
        latex: `U: ${matrizLatex(U, { marcadas: new Set([`${r},${c}`, `${i},${c}`]) })} \\qquad L: ${matrizLatex(L, { marcadas: new Set([`${i},${r}`]) })}`, grupo,
      });
    }
    r++;
  }
  return { P, L, U, pasos, intercambios };
}

const lu: Herramienta = {
  ayuda: () => 'Escribe la matriz que quieres factorizar',
  tamanos: () => [FILAS, COLUMNAS],
  entradas: t => [{ clave: 'A', nombre: 'Matriz A', filas: t['m'], columnas: t['n'] }],
  ejemplos: [
    { nombre: 'A = LU', tamanos: { m: 4, n: 4 }, valores: { A: [[3, -7, -2, 2], [-3, 5, 1, 0], [6, -4, 0, -5], [-9, 5, -5, 12]] } },
    { nombre: 'Con intercambio', tamanos: { m: 3, n: 3 }, valores: { A: [[0, 2, 1], [1, 1, 0], [2, 1, 3]] } },
  ],
  resolver: ({ A }) => {
    const { P, L, U, pasos, intercambios } = factorizarLU(A);
    const izquierda = intercambios ? 'PA' : 'A';
    return {
      tono: 'ok', titulo: intercambios ? 'Factorización PA = LU' : 'Factorización A = LU',
      respuesta: [`$$L = ${matrizLatex(L)} \\qquad U = ${matrizLatex(U)}$$`,
        ...(intercambios ? [`$$P = ${matrizLatex(P)}$$`, 'P guarda los intercambios de filas que hicieron falta'] : [])],
      pasos: [
        inicio('Matriz A', matrizLatex(A), ['Se reduce solo hacia abajo; cada multiplicador se anota en L']), ...pasos,
        { titulo: 'Comprobar el producto', latex: `LU = ${matrizLatex(L)}${matrizLatex(U)} = ${matrizLatex(multiplicar(L, U))} = ${izquierda}` },
      ],
    };
  },
};

export const CAPITULO_2 = { operaciones, inversa, invertible, lu };
