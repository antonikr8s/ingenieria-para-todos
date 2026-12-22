import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import katex from 'katex';

const escapar = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const formula = (f: string, bloque: boolean) => katex.renderToString(f, { throwOnError: false, displayMode: bloque });

/**
 * Texto con fórmulas: $…$ en línea, $$…$$ centradas y **negritas**.
 * Con «latex» se dibuja una sola fórmula centrada.
 */
@Component({
  selector: 'app-texto-math',
  host: { class: 'block max-w-full overflow-x-auto overflow-y-hidden' },
  template: `<div class="px-1" [class.w-max]="!!latex()" [innerHTML]="html()"></div>`,
})
export class TextoMath {
  private sanitizer = inject(DomSanitizer);
  texto = input('');
  latex = input('');

  html = computed(() => {
    const html = this.latex()
      ? formula(this.latex(), true)
      : this.texto().split(/(\$\$[\s\S]+?\$\$|\$[^$]+\$|\*\*[^*]+\*\*)/g).map(p => {
        if (p.startsWith('$$')) return formula(p.slice(2, -2), true);
        if (p.startsWith('$')) return formula(p.slice(1, -1), false);
        if (p.startsWith('**')) return `<strong class="font-semibold">${escapar(p.slice(2, -2))}</strong>`;
        return escapar(p);
      }).join('');
    // KaTeX escapa lo que recibe y el resto del texto se escapa aquí
    return this.sanitizer.bypassSecurityTrustHtml(html);
  });
}
