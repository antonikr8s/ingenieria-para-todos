import type { NombreIcono } from '../../shared/components/icono/icono';

/** Herramientas de la calculadora: lo que muestran las tarjetas y el menú (el cálculo está en features/calculadora/motor). */
export interface HerramientaInfo {
  id: string;
  /** Capítulo al que pertenece */
  capitulo: string;
  /** Secciones del libro donde se usa */
  secciones: string;
  titulo: string;
  descripcion: string;
  icono: NombreIcono;
}

export const HERRAMIENTAS: readonly HerramientaInfo[] = [
  // Capítulo 1
  { id: 'sistemas', capitulo: '1', secciones: '1.1, 1.2 y 1.5', titulo: 'Resolver sistema', descripcion: 'Gauss-Jordan con solución única, infinitas soluciones o sin solución', icono: 'sistema' },
  { id: 'escalonada', capitulo: '1', secciones: '1.2', titulo: 'Forma escalonada', descripcion: 'Reduce por filas y marca los pivotes y el rango', icono: 'filas' },
  { id: 'combinacion', capitulo: '1', secciones: '1.3', titulo: 'Combinación lineal', descripcion: 'Averigua si b es combinación de los vectores y con qué pesos', icono: 'vector' },
  { id: 'producto-ax', capitulo: '1', secciones: '1.4', titulo: 'Producto Ax', descripcion: 'Calcula Ax o revisa si Ax = b tiene solución para todo b', icono: 'axb' },
  { id: 'independencia', capitulo: '1', secciones: '1.7', titulo: 'Independencia lineal', descripcion: 'Dice si los vectores son independientes o cómo dependen entre sí', icono: 'vectores' },
  { id: 'transformacion', capitulo: '1', secciones: '1.8 y 1.9', titulo: 'Transformación lineal', descripcion: 'Revisa si T(x) = Ax es uno a uno y si es sobre', icono: 'transformacion' },
  // Capítulo 2
  { id: 'operaciones', capitulo: '2', secciones: '2.1', titulo: 'Operaciones con matrices', descripcion: 'Suma, resta, escalar, producto, transpuesta y potencias', icono: 'matriz' },
  { id: 'inversa', capitulo: '2', secciones: '2.2', titulo: 'Matriz inversa', descripcion: 'Halla la inversa reduciendo [A | I]', icono: 'inversa' },
  { id: 'invertible', capitulo: '2', secciones: '2.3', titulo: '¿Es invertible?', descripcion: 'Aplica el teorema de la matriz invertible y sus condiciones', icono: 'check' },
  { id: 'lu', capitulo: '2', secciones: '2.5', titulo: 'Factorización LU', descripcion: 'Descompone A = LU, o PA = LU si hay que intercambiar filas', icono: 'lu' },
  // Capítulo 3
  { id: 'determinante', capitulo: '3', secciones: '3.1 y 3.2', titulo: 'Determinante', descripcion: 'Por cofactores o por reducción por filas', icono: 'determinante' },
  { id: 'cramer', capitulo: '3', secciones: '3.3', titulo: 'Regla de Cramer', descripcion: 'Resuelve un sistema cuadrado con determinantes', icono: 'axb' },
  { id: 'adjunta', capitulo: '3', secciones: '3.3', titulo: 'Inversa por la adjunta', descripcion: 'Cofactores, matriz adjunta e inversa', icono: 'inversa' },
  { id: 'area-volumen', capitulo: '3', secciones: '3.3', titulo: 'Área y volumen', descripcion: 'Paralelogramo, triángulo o paralelepípedo con el determinante', icono: 'volumen' },
  // Capítulo 4
  { id: 'espacios', capitulo: '4', secciones: '4.2, 4.5 y 4.6', titulo: 'Col A, Fila A y Nul A', descripcion: 'Una base de cada espacio, el rango y la dimensión', icono: 'bloques' },
  { id: 'base', capitulo: '4', secciones: '4.3 y 4.5', titulo: 'Base y dimensión', descripcion: 'Saca una base del conjunto generado por unos vectores', icono: 'vectores' },
  { id: 'coordenadas', capitulo: '4', secciones: '4.4', titulo: 'Coordenadas en una base', descripcion: 'Escribe un vector x en las coordenadas de la base B', icono: 'vector' },
  { id: 'cambio-base', capitulo: '4', secciones: '4.7', titulo: 'Cambio de base', descripcion: 'Halla la matriz que pasa de la base B a la base C', icono: 'transformacion' },
];

/** Herramienta para practicar cada subtema (botón «Practicar en la calculadora» del capítulo) */
export const HERRAMIENTA_DE_SUBTEMA: Partial<Record<string, string>> = {
  '1.1': 'sistemas', '1.2': 'escalonada', '1.3': 'combinacion', '1.4': 'producto-ax', '1.5': 'sistemas',
  '1.6': 'sistemas', '1.7': 'independencia', '1.8': 'transformacion', '1.9': 'transformacion',
  '2.1': 'operaciones', '2.2': 'inversa', '2.3': 'invertible', '2.5': 'lu', '2.8': 'espacios',
  '3.1': 'determinante', '3.2': 'determinante', '3.3': 'cramer',
};
