import { CAPITULO_1 } from './capitulo-1';
import { CAPITULO_2 } from './capitulo-2';
import { CAPITULO_3 } from './capitulo-3';
import { CAPITULO_4 } from './capitulo-4';
import { Herramienta } from './tipos';

/** Cálculo de cada herramienta, por el mismo id de core/data/herramientas.ts */
export const MOTOR: Record<string, Herramienta> = { ...CAPITULO_1, ...CAPITULO_2, ...CAPITULO_3, ...CAPITULO_4 };
