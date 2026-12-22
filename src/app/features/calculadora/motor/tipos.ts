import { Matriz, Paso } from './matriz';

export type Opciones = Record<string, string>;
export type Tamanos = Record<string, number>;

export interface Opcion {
  clave: string;
  nombre: string;
  valores: { valor: string; texto: string }[];
}

export interface Tamano {
  clave: string;
  nombre: string;
  min: number;
  max: number;
  inicial: number;
}

/** Una matriz que escribe el estudiante */
export interface Entrada {
  clave: string;
  nombre: string;
  filas: number;
  columnas: number;
  /** Encabezado de cada columna en LaTeX (x_1, v_1, b…) */
  encabezados?: string[];
  /** Línea vertical después de esta columna */
  linea?: number;
}

export interface Ejemplo {
  nombre: string;
  opciones?: Opciones;
  tamanos: Tamanos;
  valores: Record<string, (string | number)[][]>;
}

export interface Resultado {
  /** ok = verde, aviso = naranja (sin solución, no invertible…) */
  tono: 'ok' | 'aviso';
  titulo: string;
  /** Texto con fórmulas: $…$ en línea y $$…$$ centradas */
  respuesta: string[];
  pasos: Paso[];
}

export interface Herramienta {
  /** Qué debe escribir el estudiante */
  ayuda: (o: Opciones) => string;
  opciones?: (t: Tamanos) => Opcion[];
  tamanos: (o: Opciones) => Tamano[];
  entradas: (t: Tamanos, o: Opciones) => Entrada[];
  ejemplos: Ejemplo[];
  resolver: (datos: Record<string, Matriz>, o: Opciones, t: Tamanos) => Resultado;
}
