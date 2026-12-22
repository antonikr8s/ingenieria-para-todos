import { Fraccion } from './fraccion';
import { Paso, columna, matrizLatex, multiplicar, productoPunto, reducir, sumaLatex, vectorLatex } from './matriz';
import { Solucion, casillasPivote, columnasPivote, leerSolucion, lista, variable } from './solucion';
import { Entrada, Herramienta, Resultado, Tamano } from './tipos';

export const FILAS: Tamano = { clave: 'm', nombre: 'Filas', min: 1, max: 6, inicial: 3 };
export const COLUMNAS: Tamano = { clave: 'n', nombre: 'Columnas', min: 1, max: 6, inicial: 3 };

export const encabezadosDe = (n: number, letra: string, ultimo?: string) =>
  [...Array.from({ length: n }, (_, j) => (letra === 'x' ? variable(j) : `\\mathbf{${letra}}_{${j + 1}}`)), ...(ultimo ? [ultimo] : [])];

/** Matriz [vectores | b], para sistemas, combinaciones y coordenadas */
export const aumentada = (m: number, n: number, nombre: string, letra = 'x', ultimo = 'b'): Entrada =>
  ({ clave: 'A', nombre, filas: m, columnas: n + 1, linea: n, encabezados: encabezadosDe(n, letra, letra === 'x' ? ultimo : `\\mathbf{${ultimo}}`) });

export const inicio = (titulo: string, latex: string, texto?: string[]): Paso => ({ titulo, latex, texto });

const filaImposible = (s: Solucion, b: Fraccion) =>
  `La fila ${s.filaImposible! + 1} de la matriz reducida dice $0 = ${b.latex}$, y eso es imposible`;

const sistemas: Herramienta = {
  ayuda: () => 'Escribe la matriz aumentada: los coeficientes de cada ecuación y, después de la línea, el término independiente',
  tamanos: () => [{ ...FILAS, nombre: 'Ecuaciones' }, { ...COLUMNAS, nombre: 'Incógnitas' }],
  entradas: t => [aumentada(t['m'], t['n'], 'Matriz aumentada')],
  ejemplos: [
    { nombre: 'Solución única', tamanos: { m: 3, n: 3 }, valores: { A: [[1, -2, 1, 0], [0, 2, -8, 8], [-4, 5, 9, -9]] } },
    { nombre: 'Infinitas soluciones', tamanos: { m: 3, n: 5 }, valores: { A: [[0, 3, -6, 6, 4, -5], [3, -7, 8, -5, 8, 9], [3, -9, 12, -9, 6, 15]] } },
    { nombre: 'Sin solución', tamanos: { m: 3, n: 3 }, valores: { A: [[0, 1, -4, 8], [2, -3, 2, 1], [5, -8, 7, 1]] } },
  ],
  resolver: ({ A }) => {
    const n = A[0].length - 1;
    const r = reducir(A, { columnasPivote: n, linea: n });
    const s = leerSolucion(r, n);
    const pasos: Paso[] = [inicio('Matriz aumentada del sistema', matrizLatex(A, { linea: n })), ...r.pasos];
    if (s.tipo === 'ninguna') {
      return { tono: 'aviso', titulo: 'El sistema no tiene solución (es inconsistente)', respuesta: [filaImposible(s, r.matriz[s.filaImposible!][n])], pasos };
    }
    if (s.tipo === 'unica') {
      const v = s.particular;
      pasos.push({
        titulo: 'Comprobar la solución en cada ecuación',
        latex: `\\begin{aligned}${A.map(f => `${f.slice(0, n).map((c, j) => `${c.latexFactor}\\cdot ${v[j].latexFactor}`).join(' + ')} &= ${f[n].latex}`).join(' \\\\[3pt] ')}\\end{aligned}`,
      });
      return { tono: 'ok', titulo: 'El sistema tiene solución única', respuesta: s.general, pasos };
    }
    return {
      tono: 'ok', titulo: 'El sistema tiene infinitas soluciones',
      respuesta: [...s.general, 'En forma vectorial paramétrica:', `$$${s.parametrica}$$`], pasos,
    };
  },
};

const escalonada: Herramienta = {
  ayuda: () => 'Escribe la matriz que quieres reducir',
  opciones: () => [{ clave: 'tipo', nombre: 'Hasta', valores: [{ valor: 'reducida', texto: 'Escalonada reducida' }, { valor: 'escalonada', texto: 'Escalonada' }] }],
  tamanos: () => [FILAS, { ...COLUMNAS, max: 7, inicial: 4 }],
  entradas: t => [{ clave: 'A', nombre: 'Matriz A', filas: t['m'], columnas: t['n'] }],
  ejemplos: [
    { nombre: 'Matriz 4 × 5', tamanos: { m: 4, n: 5 }, valores: { A: [[0, -3, -6, 4, 9], [-1, -2, -1, 3, 1], [-2, -3, 0, 3, -1], [1, 4, 5, -9, -7]] } },
    { nombre: 'Matriz 3 × 4', tamanos: { m: 3, n: 4 }, valores: { A: [[1, 2, 4, 8], [2, 4, 6, 8], [3, 6, 9, 12]] } },
  ],
  resolver: ({ A }, o) => {
    const reducida = o['tipo'] !== 'escalonada';
    const r = reducir(A, { reducida });
    const cols = columnasPivote(r).map(c => c + 1);
    return {
      tono: 'ok', titulo: reducida ? 'Forma escalonada reducida' : 'Forma escalonada',
      respuesta: [
        `$$${matrizLatex(r.matriz)}$$`,
        cols.length ? `Columnas pivote: ${lista(cols)}` : 'No hay pivotes: es la matriz cero',
        `Rango: ${cols.length}`,
      ],
      pasos: [
        inicio('Matriz A', matrizLatex(A)), ...r.pasos,
        ...(cols.length ? [{ titulo: 'Posiciones pivote', texto: ['Los pivotes están marcados en azul'], latex: matrizLatex(r.matriz, { marcadas: casillasPivote(r) }) }] : []),
      ],
    };
  },
};

const combinacion: Herramienta = {
  ayuda: () => 'Cada columna es un vector; la última, después de la línea, es el vector b',
  tamanos: () => [{ ...FILAS, nombre: 'Entradas de cada vector' }, { ...COLUMNAS, nombre: 'Vectores', inicial: 2 }],
  entradas: t => [aumentada(t['m'], t['n'], 'Vectores y b', 'v')],
  ejemplos: [
    { nombre: 'Sí es combinación', tamanos: { m: 3, n: 2 }, valores: { A: [[1, 2, 7], [-2, 5, 4], [-5, 6, -3]] } },
    { nombre: 'No es combinación', tamanos: { m: 3, n: 2 }, valores: { A: [[1, 5, -3], [-2, -13, 8], [3, -3, 1]] } },
  ],
  resolver: ({ A }) => {
    const n = A[0].length - 1;
    const r = reducir(A, { columnasPivote: n, linea: n });
    const s = leerSolucion(r, n);
    const pasos: Paso[] = [
      inicio('Plantear la ecuación vectorial', matrizLatex(A, { linea: n }), [`Se buscan pesos con $${Array.from({ length: n }, (_, j) => `${variable(j)}\\mathbf{v}_{${j + 1}}`).join(' + ')} = \\mathbf{b}$, que es el sistema con esta matriz aumentada`]),
      ...r.pasos,
    ];
    if (s.tipo === 'ninguna') {
      return { tono: 'aviso', titulo: 'b no es combinación lineal de los vectores', respuesta: [filaImposible(s, r.matriz[s.filaImposible!][n])], pasos };
    }
    const suma = sumaLatex(s.particular.map((c, j) => [c, `\\mathbf{v}_{${j + 1}}`]));
    return {
      tono: 'ok', titulo: 'b sí es combinación lineal de los vectores',
      respuesta: [`$$\\mathbf{b} = ${suma === '0' ? '\\mathbf{0}' : suma}$$`,
        ...(s.tipo === 'infinitas' ? ['Hay infinitas maneras de escribirlo; todas salen de:', ...s.general] : ['Es la única manera de escribirlo'])],
      pasos,
    };
  },
};

const productoAx: Herramienta = {
  ayuda: o => (o['que'] === 'todo' ? 'Escribe la matriz A' : 'Escribe la matriz A y el vector x, que lleva una entrada por cada columna de A'),
  opciones: () => [{ clave: 'que', nombre: 'Quiero', valores: [{ valor: 'producto', texto: 'Calcular Ax' }, { valor: 'todo', texto: 'Saber si Ax = b tiene solución para todo b' }] }],
  tamanos: () => [{ ...FILAS, inicial: 2 }, COLUMNAS],
  entradas: (t, o) => [
    { clave: 'A', nombre: 'Matriz A', filas: t['m'], columnas: t['n'] },
    ...(o['que'] === 'todo' ? [] : [{ clave: 'x', nombre: 'Vector x', filas: t['n'], columnas: 1 }]),
  ],
  ejemplos: [
    { nombre: 'Producto Ax', opciones: { que: 'producto' }, tamanos: { m: 2, n: 3 }, valores: { A: [[1, 2, -1], [0, -5, 3]], x: [[4], [3], [7]] } },
    { nombre: 'Solución para todo b', opciones: { que: 'todo' }, tamanos: { m: 3, n: 3 }, valores: { A: [[1, 3, 4], [-4, 2, -6], [-3, -2, -7]] } },
  ],
  resolver: ({ A, x }, o): Resultado => {
    if (o['que'] === 'todo') {
      const r = reducir(A, { reducida: false });
      const si = r.pivotes.length === A.length;
      return {
        tono: si ? 'ok' : 'aviso',
        titulo: si ? 'Ax = b tiene solución para todo b' : 'Ax = b no tiene solución para todo b',
        respuesta: [`A tiene ${A.length} ${A.length === 1 ? 'fila' : 'filas'} y ${r.pivotes.length} ${r.pivotes.length === 1 ? 'pivote' : 'pivotes'}`,
          si ? `Hay un pivote en cada fila, así que las columnas de A generan $\\mathbb{R}^{${A.length}}$` : 'Falta un pivote en alguna fila: para algunos b el sistema es inconsistente'],
        pasos: [inicio('Matriz A', matrizLatex(A)), ...r.pasos, { titulo: 'Contar los pivotes', latex: matrizLatex(r.matriz, { marcadas: casillasPivote(r) }) }],
      };
    }
    const v = columna(x, 0);
    const y = multiplicar(A, x);
    return {
      tono: 'ok', titulo: 'Producto Ax', respuesta: [`$$A\\mathbf{x} = ${matrizLatex(y)}$$`],
      pasos: [
        inicio('Plantear el producto', `${matrizLatex(A)}${matrizLatex(x)}`),
        { titulo: 'Como combinación de las columnas de A', texto: ['Cada entrada de x multiplica a la columna que le corresponde'], latex: v.map((c, j) => `${c.latexFactor}${vectorLatex(columna(A, j))}`).join(' + ') },
        { titulo: 'Regla fila por vector', texto: ['Cada fila de A se multiplica por x y se suma'], latex: `\\begin{aligned}${A.map((f, i) => `\\text{Fila ${i + 1}: } & ${f.map((c, j) => `${c.latexFactor}\\cdot ${v[j].latexFactor}`).join(' + ')} = ${productoPunto(f, v).latex}`).join(' \\\\[3pt] ')}\\end{aligned}` },
        { titulo: 'Resultado', latex: `A\\mathbf{x} = ${matrizLatex(y)}` },
      ],
    };
  },
};

const independencia: Herramienta = {
  ayuda: () => 'Cada columna es un vector',
  tamanos: () => [{ ...FILAS, nombre: 'Entradas de cada vector' }, { ...COLUMNAS, nombre: 'Vectores' }],
  entradas: t => [{ clave: 'A', nombre: 'Vectores en columnas', filas: t['m'], columnas: t['n'], encabezados: encabezadosDe(t['n'], 'v') }],
  ejemplos: [
    { nombre: 'Dependientes', tamanos: { m: 3, n: 3 }, valores: { A: [[1, 4, 2], [2, 5, 1], [3, 6, 0]] } },
    { nombre: 'Independientes', tamanos: { m: 3, n: 3 }, valores: { A: [[0, 1, 4], [1, 2, -1], [5, 8, 0]] } },
  ],
  resolver: ({ A }) => {
    const n = A[0].length;
    const r = reducir(A);
    const pasos: Paso[] = [
      inicio('Plantear la ecuación homogénea', matrizLatex(A), [`Se resuelve $${Array.from({ length: n }, (_, j) => `${variable(j)}\\mathbf{v}_{${j + 1}}`).join(' + ')} = \\mathbf{0}$; la columna de ceros no cambia al reducir, por eso no se escribe`]),
      ...r.pasos,
    ];
    if (r.pivotes.length === n) {
      return { tono: 'ok', titulo: 'Los vectores son linealmente independientes', respuesta: ['Hay un pivote en cada columna: la única solución es la trivial, con todos los pesos en 0'], pasos };
    }
    const libre = Array.from({ length: n }, (_, j) => j).find(j => !columnasPivote(r).includes(j))!;
    const pesos = Array.from({ length: n }, (_, j) => {
      const p = r.pivotes.find(q => q.columna === j);
      return j === libre ? Fraccion.UNO : p ? r.matriz[p.fila][libre].opuesto() : Fraccion.CERO;
    });
    return {
      tono: 'aviso', titulo: 'Los vectores son linealmente dependientes',
      respuesta: [
        `${n - r.pivotes.length === 1 ? 'Hay una variable libre' : `Hay ${n - r.pivotes.length} variables libres`}, así que existe una solución distinta de la trivial`,
        ...(A[0].length > A.length ? [`Además hay más vectores (${n}) que entradas (${A.length})`] : []),
        'Una relación de dependencia es:', `$$${sumaLatex(pesos.map((c, j) => [c, `\\mathbf{v}_{${j + 1}}`]))} = \\mathbf{0}$$`,
      ],
      pasos,
    };
  },
};

const transformacion: Herramienta = {
  ayuda: () => 'Escribe la matriz estándar A de la transformación T(x) = Ax',
  tamanos: () => [FILAS, COLUMNAS],
  entradas: t => [{ clave: 'A', nombre: 'Matriz estándar A', filas: t['m'], columnas: t['n'] }],
  ejemplos: [
    { nombre: 'Uno a uno, no sobre', tamanos: { m: 3, n: 2 }, valores: { A: [[3, 1], [5, 7], [1, 3]] } },
    { nombre: 'Sobre, no uno a uno', tamanos: { m: 3, n: 4 }, valores: { A: [[1, -4, 8, 1], [0, 2, -1, 3], [0, 0, 0, 5]] } },
  ],
  resolver: ({ A }) => {
    const [m, n] = [A.length, A[0].length];
    const r = reducir(A, { reducida: false });
    const k = r.pivotes.length;
    return {
      tono: 'ok', titulo: `T va de ℝ${superindice(n)} a ℝ${superindice(m)}`,
      respuesta: [
        k === n ? 'Es **uno a uno**: hay un pivote en cada columna, no hay variables libres' : 'No es uno a uno: alguna columna no tiene pivote, hay variables libres',
        k === m ? `Es **sobre**: hay un pivote en cada fila, las columnas generan $\\mathbb{R}^{${m}}$` : `No es sobre: alguna fila no tiene pivote, las columnas no generan $\\mathbb{R}^{${m}}$`,
      ],
      pasos: [
        inicio('Matriz estándar', matrizLatex(A), [`$T(\\mathbf{x}) = A\\mathbf{x}$; las columnas de A son $T(\\mathbf{e}_1), \\dots, T(\\mathbf{e}_{${n}})$`]),
        ...r.pasos,
        { titulo: 'Contar los pivotes', texto: [`Hay ${k} ${k === 1 ? 'pivote' : 'pivotes'}, ${m} ${m === 1 ? 'fila' : 'filas'} y ${n} ${n === 1 ? 'columna' : 'columnas'}`], latex: matrizLatex(r.matriz, { marcadas: casillasPivote(r) }) },
      ],
    };
  },
};

const superindice = (n: number) => String(n).split('').map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('');

export const CAPITULO_1 = { sistemas, escalonada, combinacion, 'producto-ax': productoAx, independencia, transformacion };
