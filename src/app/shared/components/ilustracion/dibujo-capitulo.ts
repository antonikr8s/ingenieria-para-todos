import { Component, input } from '@angular/core';

/** Dibujo de cada tarjeta de capítulo en el inicio (como la imagen de referencia). */
@Component({
  selector: 'app-dibujo-capitulo',
  host: { class: 'block h-full w-full', 'aria-hidden': 'true' },
  styles: [`
    svg { width: 100%; height: 100%; }
    .t { stroke: #2563eb; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .f { stroke: #60a5fa; fill: none; stroke-width: 1.6; stroke-dasharray: 4 4; }
    text { fill: #1d4ed8; font-family: Cambria, Georgia, 'Times New Roman', serif; font-style: italic; }
  `],
  template: `
  <svg viewBox="0 0 110 110">
    @switch (id()) {
    @case ('1') {
      <path class="t" d="M55 98V14M14 55h86" />
      <path class="t" d="m51 20 4-7 4 7M94 51l7 4-7 4" />
      <path class="t" d="M22 88 88 22M20 32l70 46M30 96 80 14" stroke-width="1.6" />
      <text x="62" y="20" font-size="13">y</text><text x="94" y="70" font-size="13">x</text>
    }
    @case ('2') {
      <path class="t" d="M16 22h-7v66h7M94 22h7v66h-7" stroke-width="2.4" />
      <text x="18" y="48" font-size="21">a</text><text x="30" y="53" font-size="12">11</text>
      <text x="58" y="48" font-size="21">a</text><text x="70" y="53" font-size="12">12</text>
      <text x="18" y="80" font-size="21">a</text><text x="30" y="85" font-size="12">21</text>
      <text x="58" y="80" font-size="21">a</text><text x="70" y="85" font-size="12">22</text>
    }
    @case ('3') {
      <path class="t" d="M55 14 18 90h74Z" />
      <path class="f" d="M55 14v62M18 90l37-14 37 14" />
      <circle cx="55" cy="14" r="3.5" fill="#2563eb" /><circle cx="18" cy="90" r="3.5" fill="#2563eb" /><circle cx="92" cy="90" r="3.5" fill="#2563eb" />
    }
    @default {
      <circle cx="62" cy="42" r="30" fill="#93c5fd" opacity=".45" />
      <circle cx="40" cy="66" r="26" fill="#60a5fa" opacity=".35" />
      <circle cx="72" cy="70" r="22" fill="#3b82f6" opacity=".35" />
    }
    }
  </svg>`,
})
export class DibujoCapitulo {
  id = input.required<string>();
}
