import { Matriz, Paso, baseNulo, columna, columnas, matrizLatex, reducir, sumaLatex, unir, vectorLatex } from './matriz';
import { COLUMNAS, FILAS, aumentada, encabezadosDe, inicio } from './capitulo-1';
import { ORDEN } from './capitulo-2';
import { casillasPivote, columnasPivote, leerSolucion, lista, variable } from './solucion';
import { Herramienta } from './tipos';

const conjunto = (vectores: string[]) => `\\left\\{ ${vectores.join(',\\; ')} \\right\\}`;

const espacios: Herramienta = {
  ayuda: () => 'Escribe la matriz A',
  tamanos: () => [FILAS, { ...COLUMNAS, inicial: 5 }],
  entradas: t => [{ clave: 'A', nombre: 'Matriz A', filas: t['m'], columnas: t['n'] }],
  ejemplos: [
    { nombre: 'Matriz 3 × 5', tamanos: { m: 3, n: 5 }, valores: { A: [[-3, 6, -1, 1, -7], [1, -2, 2, 3, -1], [2, -4, 5, 8, -4]] } },
    { nombre: 'Nul A = {0}', tamanos: { m: 3, n: 2 }, valores: { A: [[1, 2], [0, 1], [3, 4]] } },
  ],
  resolver: ({ A }) => {
    const [m, n] = [A.length, A[0].length];
    const r = reducir(A);
    const rango = r.pivotes.length;
    const nulo = baseNulo(r.matriz, r.pivotes, n);
    const col = columnasPivote(r);
    const baseCol = rango ? `$$${conjunto(col.map(j => vectorLatex(columna(A, j))))}$$` : 'Solo el vector cero';
    const baseFila = rango ? `$$${conjunto(r.matriz.slice(0, rango).map(f => matrizLatex([f])))}$$` : 'Solo el vector cero';
    const baseNul = nulo.length ? `$$${conjunto(nulo.map(v => vectorLatex(v.vector)))}$$` : 'Solo el vector cero: no tiene base y su dimensión es 0';
    const pasos: Paso[] = [
      inicio('Matriz A', matrizLatex(A)), ...r.pasos,
      { titulo: 'Base de Col A', texto: [rango ? `Las columnas pivote son ${lista(col.map(c => c + 1))}; se toman de la matriz A original, no de la reducida` : 'No hay columnas pivote'], latex: matrizLatex(r.matriz, { marcadas: casillasPivote(r) }) },
      { titulo: 'Base de Fila A', texto: ['Son las filas distintas de cero de la matriz reducida'] },
      nulo.length
        ? { titulo: 'Base de Nul A', texto: [`Se resuelve $A\\mathbf{x} = \\mathbf{0}$: cada variable libre da un vector`], latex: `\\mathbf{x} = ${nulo.map(v => `${variable(v.libre)}${vectorLatex(v.vector)}`).join(' + ')}` }
        : { titulo: 'Base de Nul A', texto: ['No hay variables libres: la única solución de $A\\mathbf{x} = \\mathbf{0}$ es la trivial'] },
      { titulo: 'Teorema del rango', texto: ['El rango más la dimensión de Nul A da el número de columnas'], latex: `${rango} + ${nulo.length} = ${n}` },
    ];
    return {
      tono: 'ok', titulo: `Rango ${rango} y dimensión de Nul A ${nulo.length}`,
      respuesta: [
        `**Base de Col A** (dimensión ${rango}, dentro de $\\mathbb{R}^{${m}}$)`, baseCol,
        `**Base de Fila A** (dimensión ${rango}, dentro de $\\mathbb{R}^{${n}}$)`, baseFila,
        `**Base de Nul A** (dimensión ${nulo.length}, dentro de $\\mathbb{R}^{${n}}$)`, baseNul,
      ],
      pasos,
    };
  },
};

const base: Herramienta = {
  ayuda: () => 'Cada columna es un vector del conjunto',
  tamanos: () => [{ ...FILAS, nombre: 'Entradas de cada vector' }, { ...COLUMNAS, nombre: 'Vectores' }],
  entradas: t => [{ clave: 'A', nombre: 'Vectores en columnas', filas: t['m'], columnas: t['n'], encabezados: encabezadosDe(t['n'], 'v') }],
  ejemplos: [
    { nombre: 'Sobra un vector', tamanos: { m: 3, n: 3 }, valores: { A: [[0, 2, 6], [2, 2, 16], [-1, 0, -5]] } },
    { nombre: 'Base de ℝ³', tamanos: { m: 3, n: 3 }, valores: { A: [[3, -4, -2], [0, 1, 1], [-6, 7, 5]] } },
  ],
  resolver: ({ A }) => {
    const [m, n] = [A.length, A[0].length];
    const r = reducir(A);
    const cols = columnasPivote(r);
    const k = cols.length;
    const pasos: Paso[] = [inicio('Vectores en columnas', matrizLatex(A)), ...r.pasos];
    if (!k) return { tono: 'aviso', titulo: 'El conjunto solo genera el vector cero', respuesta: ['No tiene base y su dimensión es 0'], pasos };
    pasos.push({ titulo: 'Quedarse con las columnas pivote', texto: ['Las columnas sin pivote son combinación de las anteriores y se quitan'], latex: matrizLatex(r.matriz, { marcadas: casillasPivote(r) }) });
    const sobran = Array.from({ length: n }, (_, j) => j).filter(j => !cols.includes(j));
    const esBase = k === n && k === m;
    return {
      tono: 'ok', titulo: esBase ? `Los vectores ya son una base de ℝ${'⁰¹²³⁴⁵⁶'[m]}` : `La dimensión es ${k}`,
      respuesta: [
        `Una base es $${conjunto(cols.map(j => `\\mathbf{v}_{${j + 1}}`))}$:`, `$$${conjunto(cols.map(j => vectorLatex(columna(A, j))))}$$`,
        ...sobran.map(j => {
          const suma = sumaLatex(cols.map((c, i) => [r.matriz[i][j], `\\mathbf{v}_{${c + 1}}`]));
          return `$\\mathbf{v}_{${j + 1}} = ${suma === '0' ? '\\mathbf{0}' : suma}$, por eso sobra`;
        }),
        k === m ? `Generan todo $\\mathbb{R}^{${m}}$` : `Generan un subespacio de dimensión ${k} de $\\mathbb{R}^{${m}}$`,
      ],
      pasos,
    };
  },
};

const noEsBase = (quien: string, pasos: Paso[]) =>
  ({ tono: 'aviso' as const, titulo: `${quien} no es una base`, respuesta: ['Sus vectores son linealmente dependientes: falta un pivote'], pasos });

const coordenadas: Herramienta = {
  ayuda: () => 'Las columnas son los vectores de la base B; la última, después de la línea, es el vector x',
  tamanos: () => [{ ...ORDEN, nombre: 'Vectores de la base' }],
  entradas: t => [aumentada(t['n'], t['n'], 'Base B y vector x', 'b', 'x')],
  ejemplos: [
    { nombre: 'Base de ℝ²', tamanos: { n: 2 }, valores: { A: [[2, -1, 4], [1, 1, 5]] } },
    { nombre: 'Base de ℝ³', tamanos: { n: 3 }, valores: { A: [[1, -3, 2, 8], [-1, 4, -2, -9], [-3, 9, 4, 6]] } },
  ],
  resolver: ({ A }) => {
    const n = A.length;
    const r = reducir(A, { columnasPivote: n, linea: n });
    const pasos: Paso[] = [inicio('Plantear el sistema', matrizLatex(A, { linea: n }), [`Se buscan los pesos con $${Array.from({ length: n }, (_, j) => `${variable(j, 'c')}\\mathbf{b}_{${j + 1}}`).join(' + ')} = \\mathbf{x}$`]), ...r.pasos];
    if (r.pivotes.length < n) return noEsBase('B', pasos);
    const s = leerSolucion(r, n, 'c');
    const suma = sumaLatex(s.particular.map((c, j) => [c, `\\mathbf{b}_{${j + 1}}`]));
    return { tono: 'ok', titulo: 'Coordenadas de x en la base B', respuesta: [`$$[\\mathbf{x}]_{\\mathcal{B}} = ${vectorLatex(s.particular)}$$`, `Es decir, $\\mathbf{x} = ${suma === '0' ? '\\mathbf{0}' : suma}$`], pasos };
  },
};

const cambioBase: Herramienta = {
  ayuda: () => 'Escribe los vectores de cada base en columnas',
  tamanos: () => [{ ...ORDEN, nombre: 'Vectores de cada base', max: 5, inicial: 2 }],
  entradas: t => [
    { clave: 'B', nombre: 'Base B (de donde sales)', filas: t['n'], columnas: t['n'], encabezados: encabezadosDe(t['n'], 'b') },
    { clave: 'C', nombre: 'Base C (a donde llegas)', filas: t['n'], columnas: t['n'], encabezados: encabezadosDe(t['n'], 'c') },
  ],
  ejemplos: [{ nombre: 'Bases de ℝ²', tamanos: { n: 2 }, valores: { B: [[-9, -5], [1, -1]], C: [[1, 3], [-4, -5]] } }],
  resolver: ({ B, C }) => {
    const n = B.length;
    const junta: Matriz = unir(C, B);
    const r = reducir(junta, { columnasPivote: n, linea: n });
    const pasos: Paso[] = [inicio('Formar [C | B]', matrizLatex(junta, { linea: n }), ['Se reduce hasta que a la izquierda quede la identidad']), ...r.pasos];
    if (r.pivotes.length < n) return noEsBase('C', pasos);
    if (reducir(B).pivotes.length < n) return noEsBase('B', pasos);
    const P = columnas(r.matriz, n, 2 * n);
    return {
      tono: 'ok', titulo: 'Matriz de cambio de base de B a C',
      respuesta: [`$$\\underset{\\mathcal{C} \\leftarrow \\mathcal{B}}{P} = ${matrizLatex(P)}$$`, 'Para pasar un vector: $[\\mathbf{x}]_{\\mathcal{C}} = \\underset{\\mathcal{C} \\leftarrow \\mathcal{B}}{P}\\,[\\mathbf{x}]_{\\mathcal{B}}$'], pasos,
    };
  },
};

export const CAPITULO_4 = { espacios, base, coordenadas, 'cambio-base': cambioBase };
