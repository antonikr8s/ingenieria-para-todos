/** Fracción exacta (enteros sin límite de tamaño): 1/3 nunca se convierte en 0.3333. */
export class Fraccion {
  private constructor(readonly n: bigint, readonly d: bigint) {}

  static de(n: bigint | number, d: bigint | number = 1): Fraccion {
    let a = BigInt(n);
    let b = BigInt(d);
    if (b === 0n) throw new Error('División entre cero');
    if (b < 0n) { a = -a; b = -b; }
    const m = mcd(a < 0n ? -a : a, b);
    return new Fraccion(a / m, b / m);
  }

  static readonly CERO = Fraccion.de(0);
  static readonly UNO = Fraccion.de(1);

  /** Lee «-3», «0.5», «0,5», «7/4» o «-1.5/2». Vacío vale 0. Devuelve null si no es un número. */
  static leer(texto: string): Fraccion | null {
    const t = texto.replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '.');
    if (!t) return Fraccion.CERO;
    const partes = t.split('/');
    if (partes.length > 2) return null;
    const numeros = partes.map(leerDecimal);
    if (numeros.some(x => !x)) return null;
    if (numeros.length === 1) return numeros[0];
    return numeros[1]!.esCero ? null : numeros[0]!.entre(numeros[1]!);
  }

  get esCero() { return this.n === 0n; }
  get esUno() { return this.n === 1n && this.d === 1n; }
  get esNegativa() { return this.n < 0n; }

  mas(o: Fraccion) { return Fraccion.de(this.n * o.d + o.n * this.d, this.d * o.d); }
  menos(o: Fraccion) { return Fraccion.de(this.n * o.d - o.n * this.d, this.d * o.d); }
  por(o: Fraccion) { return Fraccion.de(this.n * o.n, this.d * o.d); }
  entre(o: Fraccion) { return Fraccion.de(this.n * o.d, this.d * o.n); }
  opuesto() { return new Fraccion(-this.n, this.d); }
  abs() { return this.esNegativa ? this.opuesto() : this; }
  igual(o: Fraccion) { return this.n === o.n && this.d === o.d; }

  toString() { return this.d === 1n ? `${this.n}` : `${this.n}/${this.d}`; }

  get latex(): string {
    if (this.d === 1n) return `${this.n}`;
    return this.esNegativa ? `-\\frac{${-this.n}}{${this.d}}` : `\\frac{${this.n}}{${this.d}}`;
  }

  /** Entre paréntesis si es negativa, para escribir productos: 2 \cdot (-3) */
  get latexFactor(): string {
    return this.esNegativa ? `\\left(${this.latex}\\right)` : this.latex;
  }
}

function mcd(a: bigint, b: bigint): bigint {
  while (b) [a, b] = [b, a % b];
  return a || 1n;
}

function leerDecimal(t: string): Fraccion | null {
  const m = t.match(/^([+-]?)(\d*)(?:\.(\d*))?$/);
  if (!m || (!m[2] && !m[3])) return null;
  const decimales = m[3] ?? '';
  const n = BigInt((m[2] || '0') + decimales);
  return Fraccion.de(m[1] === '-' ? -n : n, 10n ** BigInt(decimales.length));
}
