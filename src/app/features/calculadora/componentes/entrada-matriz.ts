import { Component, ElementRef, inject, input, output } from '@angular/core';
import { Entrada } from '../motor/tipos';
import { TextoMath } from './texto-math';

export interface CambioCelda { fila: number; columna: number; valor: string }

/** Cuadrícula para escribir una matriz. Flechas y Enter para moverse; también acepta pegar desde Excel. */
@Component({
  selector: 'app-entrada-matriz',
  imports: [TextoMath],
  host: { class: 'block min-w-0' },
  template: `
  <p class="mb-2 text-sm font-semibold text-stone-800">{{ entrada().nombre }}</p>
  <div class="max-w-full overflow-x-auto pb-1">
    <table class="border-separate border-spacing-1.5 rounded-xl border-x-2 border-stone-800 px-1">
      @if (entrada().encabezados; as e) {
      <thead><tr>
        @for (x of e; track $index) {
        <th class="pb-0.5 text-center text-sm font-normal text-blue-800" [class]="lineaAntes($index)"><app-texto-math [texto]="'$' + x + '$'" /></th>
        }
      </tr></thead>
      }
      <tbody>
        @for (i of rango(entrada().filas); track i) {
        <tr>
          @for (j of rango(entrada().columnas); track j) {
          <td [class]="lineaAntes(j)">
            <input type="text" autocomplete="off" spellcheck="false" placeholder="0" maxlength="14"
              class="celda" [class.celda-error]="errores().has(entrada().clave + ':' + i + ',' + j)"
              [attr.aria-label]="entrada().nombre + ', fila ' + (i + 1) + ', columna ' + (j + 1)"
              [attr.aria-invalid]="errores().has(entrada().clave + ':' + i + ',' + j)"
              [value]="valores()[i]?.[j] ?? ''" (input)="cambio.emit([{ fila: i, columna: j, valor: $any($event.target).value }])"
              (focus)="$any($event.target).select()" (keydown)="mover($event, i, j)" (paste)="pegar($event, i, j)">
          </td>
          }
        </tr>
        }
      </tbody>
    </table>
  </div>`,
})
export class EntradaMatriz {
  private elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  entrada = input.required<Entrada>();
  valores = input<string[][]>([]);
  errores = input<Set<string>>(new Set());
  cambio = output<CambioCelda[]>();
  /** Enter en la última casilla */
  terminar = output<void>();

  rango = (n: number) => Array.from({ length: n }, (_, i) => i);
  lineaAntes = (j: number) => (this.entrada().linea === j ? 'border-l-2 border-stone-400 pl-2' : '');

  mover(e: KeyboardEvent, i: number, j: number) {
    const { filas, columnas } = this.entrada();
    let k = i * columnas + j;
    if (e.key === 'ArrowDown') k += columnas;
    else if (e.key === 'ArrowUp') k -= columnas;
    else if (e.key === 'Enter') k += 1;
    else return;
    e.preventDefault();
    if (e.key === 'Enter' && k === filas * columnas) return this.terminar.emit();
    this.elemento.nativeElement.querySelectorAll<HTMLInputElement>('input')[k]?.focus();
  }

  pegar(e: ClipboardEvent, i: number, j: number) {
    const texto = e.clipboardData?.getData('text').trim() ?? '';
    if (!/[\t\n]/.test(texto)) return;
    e.preventDefault();
    const { filas, columnas } = this.entrada();
    this.cambio.emit(texto.split(/\r?\n/)
      .flatMap((f, a) => f.split('\t').map((valor, b) => ({ fila: i + a, columna: j + b, valor: valor.trim().slice(0, 14) })))
      .filter(c => c.fila < filas && c.columna < columnas));
  }
}
