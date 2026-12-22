import { Fraccion } from './fraccion';
import { Matriz, Paso, determinante as det, matrizLatex, menor, reducir, transponer } from './matriz';
import { aumentada, encabezadosDe, inicio } from './capitulo-1';
import { ORDEN } from './capitulo-2';
import { variable } from './solucion';
import { Herramienta, Resultado, Tamanos } from './tipos';

const barras = (a: Matriz) => matrizLatex(a, { borde: 'barras' });
const signo = (i: number, j: number) => ((i + j) % 2 ? Fraccion.UNO.opuesto() : Fraccion.UNO);
const dos = (a: Matriz) => `${a[0][0].latexFactor}\\cdot ${a[1][1].latexFactor} - ${a[0][1].latexFactor}\\cdot ${a[1][0].latexFactor}`;

type Linea = { tipo: 'fila' | 'columna'; k: number };

/** La fila o columna con más ceros (menos cuentas) */
function mejorLinea(a: Matriz): Linea {
  const ceros = (v: Fraccion[]) => v.filter(x => x.esCero).length;
  const opciones: (Linea & { ceros: number })[] = [
    ...a.map((f, k) => ({ tipo: 'fila' as const, k, ceros: ceros(f) })),
    ...transponer(a).map((f, k) => ({ tipo: 'columna' as const, k, ceros: ceros(f) })),
  ];
  return opciones.reduce((m, x) => (x.ceros > m.ceros ? x : m));
}

/** Desarrollo por cofactores: agrega los pasos y devuelve el determinante */
function porCofactores(a: Matriz, nombre: string, pasos: Paso[], linea: Linea = mejorLinea(a)): Fraccion {
  const n = a.length;
  if (n === 2) {
    const d = det(a);
    pasos.push({ titulo: 'Determinante 2 × 2', latex: `${nombre} = ${barras(a)} = ${dos(a)} = ${d.latex}` });
    return d;
  }
  const casillas = Array.from({ length: n }, (_, x) => (linea.tipo === 'fila' ? [linea.k, x] : [x, linea.k])).filter(([i, j]) => !a[i][j].esCero);
  const donde = `${linea.tipo === 'fila' ? 'la fila' : 'la columna'} ${linea.k + 1}`;
  if (!casillas.length) {
    pasos.push({ titulo: `Toda ${donde} es 0`, latex: `${nombre} = ${barras(a)} = 0` });
    return Fraccion.CERO;
  }
  const coeficientes = casillas.map(([i, j]) => a[i][j].por(signo(i, j)));
  const menores = casillas.map(([i, j]) => menor(a, i, j));
  pasos.push({
    titulo: `Desarrollar por ${donde}`,
    texto: [`Cada entrada lleva el signo $(-1)^{i+j}$${casillas.length < n ? ' y las que son 0 no se escriben' : ''}`],
    latex: `\\begin{aligned}${nombre} = ${barras(a)} &= ${coeficientes.map((c, x) => `${c.latexFactor}${barras(menores[x])}`).join(n > 3 ? ' \\\\[4pt] &\\quad + ' : ' + ')}\\end{aligned}`,
  });
  const valores = menores.map((m, x) => (n > 3
    ? porCofactores(m, `M_{${casillas[x][0] + 1}${casillas[x][1] + 1}}`, pasos)
    : det(m)));
  const total = valores.reduce((s, v, x) => s.mas(v.por(coeficientes[x])), Fraccion.CERO);
  const lineas = [
    ...(n === 3 ? [coeficientes.map((c, x) => `${c.latexFactor}\\left(${dos(menores[x])}\\right)`).join(' + ')] : []),
    coeficientes.map((c, x) => `${c.latexFactor}\\cdot ${valores[x].latexFactor}`).join(' + '),
    total.latex,
  ];
  pasos.push({ titulo: n === 3 ? 'Resolver los determinantes 2 × 2' : 'Sumar todos los términos', latex: `\\begin{aligned}${nombre} &= ${lineas.join(' \\\\[3pt] &= ')}\\end{aligned}` });
  return total;
}

const lineas = (n: number) => [
  { valor: 'auto', texto: 'La que tenga más ceros' },
  ...Array.from({ length: n }, (_, k) => ({ valor: `fila-${k}`, texto: `Fila ${k + 1}` })),
  ...Array.from({ length: n }, (_, k) => ({ valor: `columna-${k}`, texto: `Columna ${k + 1}` })),
];

const determinante: Herramienta = {
  ayuda: o => (o['metodo'] === 'cofactores' ? 'Escribe una matriz cuadrada de hasta 4 × 4; para tamaños mayores usa la reducción por filas' : 'Escribe una matriz cuadrada'),
  opciones: (t: Tamanos) => [
    { clave: 'metodo', nombre: 'Método', valores: [{ valor: 'cofactores', texto: 'Cofactores' }, { valor: 'reduccion', texto: 'Reducción por filas' }] },
    ...((t['n'] ?? 3) > 2 ? [{ clave: 'linea', nombre: 'Desarrollar por', valores: lineas(t['n'] ?? 3) }] : []),
  ],
  tamanos: o => [{ ...ORDEN, max: o['metodo'] === 'reduccion' ? 6 : 4 }],
  entradas: t => [{ clave: 'A', nombre: 'Matriz A', filas: t['n'], columnas: t['n'] }],
  ejemplos: [
    { nombre: '3 × 3', opciones: { metodo: 'cofactores' }, tamanos: { n: 3 }, valores: { A: [[1, 5, 0], [2, 4, -1], [0, -2, 0]] } },
    { nombre: '4 × 4 por reducción', opciones: { metodo: 'reduccion' }, tamanos: { n: 4 }, valores: { A: [[2, -8, 6, 8], [3, -9, 5, 10], [-3, 0, 1, -2], [1, -4, 0, 6]] } },
  ],
  resolver: ({ A }, o): Resultado => {
    const n = A.length;
    const pasos: Paso[] = [];
    let d: Fraccion;
    if (o['metodo'] === 'reduccion') {
      const r = reducir(A, { reducida: false });
      d = det(A);
      const diagonal = r.matriz.map((f, i) => f[i]);
      pasos.push(inicio('Matriz A', matrizLatex(A), ['Sumar a una fila un múltiplo de otra no cambia el determinante; cada intercambio le cambia el signo']), ...r.pasos);
      pasos.push({
        titulo: 'Multiplicar la diagonal',
        texto: [r.intercambios ? `Hubo ${r.intercambios} ${r.intercambios === 1 ? 'intercambio' : 'intercambios'} de filas: el signo es $(-1)^{${r.intercambios}}$` : 'No hubo intercambios de filas'],
        latex: `\\det A = ${r.intercambios ? `(-1)^{${r.intercambios}}\\cdot ` : ''}${diagonal.map(x => x.latexFactor).join('\\cdot ')} = ${d.latex}`,
      });
    } else {
      const [tipo, k] = (o['linea'] ?? 'auto').split('-');
      const elegida = tipo !== 'auto' && +k < n ? { tipo: tipo as Linea['tipo'], k: +k } : undefined;
      d = porCofactores(A, '\\det A', pasos, elegida);
    }
    return { tono: 'ok', titulo: 'Determinante', respuesta: [`$$\\det A = ${d.latex}$$`, d.esCero ? 'Como es 0, A no es invertible' : 'Como no es 0, A es invertible'], pasos };
  },
};

const cramer: Herramienta = {
  ayuda: () => 'El sistema debe tener tantas ecuaciones como incógnitas; b va después de la línea',
  tamanos: () => [{ ...ORDEN, nombre: 'Ecuaciones e incógnitas', max: 5, inicial: 2 }],
  entradas: t => [aumentada(t['n'], t['n'], 'Matriz aumentada')],
  ejemplos: [
    { nombre: 'Sistema 2 × 2', tamanos: { n: 2 }, valores: { A: [[3, -2, 6], [-5, 4, 8]] } },
    { nombre: 'Sistema 3 × 3', tamanos: { n: 3 }, valores: { A: [[2, 1, 1, 4], [-1, 0, 2, 2], [3, 1, 3, -2]] } },
  ],
  resolver: ({ A: aum }) => {
    const n = aum.length;
    const A = aum.map(f => f.slice(0, n));
    const d = det(A);
    const cuenta = (a: Matriz, v: Fraccion) => (n === 2 ? `${barras(a)} = ${dos(a)} = ${v.latex}` : `${barras(a)} = ${v.latex}`);
    const pasos: Paso[] = [inicio('Determinante de A', `\\det A = ${cuenta(A, d)}`)];
    if (d.esCero) {
      return { tono: 'aviso', titulo: 'La regla de Cramer no se puede usar', respuesta: ['$\\det A = 0$ y habría que dividir entre 0: el sistema no tiene solución o tiene infinitas', 'Usa «Resolver sistema» para saber cuál de las dos'], pasos };
    }
    const x = A.map((_, i) => {
      const Ai = A.map((f, k) => f.map((v, j) => (j === i ? aum[k][n] : v)));
      const di = det(Ai);
      const xi = di.entre(d);
      pasos.push({
        titulo: `Hallar la incógnita ${i + 1}`, texto: [`Se cambia la columna ${i + 1} de A por b`],
        latex: `\\begin{gathered}\\det A_{${i + 1}}(\\mathbf{b}) = ${cuenta(Ai, di)} \\\\[6pt] ${variable(i)} = \\frac{\\det A_{${i + 1}}(\\mathbf{b})}{\\det A} = \\frac{${di}}{${d}}${di.d === 1n && d.d === 1n && xi.d === d.n ? '' : ` = ${xi.latex}`}\\end{gathered}`,
      });
      return xi;
    });
    return { tono: 'ok', titulo: 'Solución por la regla de Cramer', respuesta: x.map((v, i) => `$${variable(i)} = ${v.latex}$`), pasos };
  },
};

const adjunta: Herramienta = {
  ayuda: () => 'Escribe una matriz cuadrada de hasta 4 × 4',
  tamanos: () => [{ ...ORDEN, max: 4 }],
  entradas: t => [{ clave: 'A', nombre: 'Matriz A', filas: t['n'], columnas: t['n'] }],
  ejemplos: [
    { nombre: 'Invertible', tamanos: { n: 3 }, valores: { A: [[2, 1, 3], [1, -1, 1], [1, 4, -2]] } },
    { nombre: 'No invertible', tamanos: { n: 2 }, valores: { A: [[2, 4], [1, 2]] } },
  ],
  resolver: ({ A }) => {
    const n = A.length;
    const C = A.map((f, i) => f.map((_, j) => signo(i, j).por(n === 2 ? menor(A, i, j)[0][0] : det(menor(A, i, j)))));
    const d = det(A);
    const adj = transponer(C);
    const pasos: Paso[] = [
      inicio('Matriz A', matrizLatex(A)),
      ...A.map((f, i): Paso => ({
        titulo: `Cofactores de la fila ${i + 1}`,
        latex: `\\begin{aligned}${f.map((_, j) => `C_{${i + 1}${j + 1}} &= ${(i + j) % 2 ? '-' : '+'}${barras(menor(A, i, j))} = ${C[i][j].latex}`).join(' \\\\[4pt] ')}\\end{aligned}`,
      })),
      { titulo: 'La adjunta es la transpuesta de los cofactores', latex: `C = ${matrizLatex(C)} \\qquad \\operatorname{adj} A = C^T = ${matrizLatex(adj)}` },
      { titulo: 'Determinante de A', texto: ['Con la fila 1 y sus cofactores'], latex: `\\det A = ${A[0].map((x, j) => `${x.latexFactor}\\cdot ${C[0][j].latexFactor}`).join(' + ')} = ${d.latex}` },
    ];
    if (d.esCero) return { tono: 'aviso', titulo: 'A no tiene inversa', respuesta: ['$\\det A = 0$', `$$\\operatorname{adj} A = ${matrizLatex(adj)}$$`], pasos };
    const inv = adj.map(f => f.map(x => x.entre(d)));
    pasos.push({ titulo: 'Dividir la adjunta entre el determinante', latex: `A^{-1} = \\frac{1}{\\det A}\\operatorname{adj} A = ${Fraccion.UNO.entre(d).latexFactor}${matrizLatex(adj)} = ${matrizLatex(inv)}` });
    return { tono: 'ok', titulo: 'Inversa por la adjunta', respuesta: [`$$A^{-1} = ${matrizLatex(inv)}$$`, `$$\\operatorname{adj} A = ${matrizLatex(adj)}$$`], pasos };
  },
};

const areaVolumen: Herramienta = {
  ayuda: () => 'Cada columna es un lado de la figura, como vector que sale del mismo vértice',
  opciones: () => [{ clave: 'figura', nombre: 'Figura', valores: [{ valor: 'paralelogramo', texto: 'Paralelogramo' }, { valor: 'triangulo', texto: 'Triángulo' }, { valor: 'paralelepipedo', texto: 'Paralelepípedo' }] }],
  tamanos: () => [],
  entradas: (_, o) => {
    const n = o['figura'] === 'paralelepipedo' ? 3 : 2;
    return [{ clave: 'A', nombre: 'Vectores en columnas', filas: n, columnas: n, encabezados: encabezadosDe(n, 'a') }];
  },
  ejemplos: [
    { nombre: 'Paralelogramo', opciones: { figura: 'paralelogramo' }, tamanos: {}, valores: { A: [[2, 6], [5, 1]] } },
    { nombre: 'Paralelepípedo', opciones: { figura: 'paralelepipedo' }, tamanos: {}, valores: { A: [[1, -2, -1], [4, -5, 2], [0, 2, -1]] } },
  ],
  resolver: ({ A }, o) => {
    const pasos: Paso[] = [inicio('Matriz con los vectores en columnas', matrizLatex(A))];
    const d = porCofactores(A, '\\det A', pasos);
    const triangulo = o['figura'] === 'triangulo';
    const v = triangulo ? d.abs().entre(Fraccion.de(2)) : d.abs();
    const nombre = A.length === 3 ? 'Volumen' : 'Área';
    pasos.push({
      titulo: triangulo ? 'La mitad del valor absoluto' : 'Tomar el valor absoluto',
      texto: triangulo ? ['El triángulo es la mitad del paralelogramo'] : undefined,
      latex: `\\text{${nombre}} = ${triangulo ? '\\tfrac{1}{2}' : ''}\\left|${d.latex}\\right| = ${v.latex}`,
    });
    return {
      tono: v.esCero ? 'aviso' : 'ok', titulo: v.esCero ? 'Los vectores no forman una figura' : nombre,
      respuesta: [`$$\\text{${nombre}} = ${v.latex}$$`, ...(v.esCero ? ['El determinante es 0: los vectores son linealmente dependientes'] : [])], pasos,
    };
  },
};

export const CAPITULO_3 = { determinante, cramer, adjunta, 'area-volumen': areaVolumen };
