import { TestBed } from '@angular/core/testing';
import { SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MathRenderPipe } from './math-render.pipe';

describe('MathRenderPipe', () => {
  const dibujar = (texto: string) => TestBed.runInInjectionContext(() => {
    const div = document.createElement('div');
    div.innerHTML = TestBed.inject(DomSanitizer).sanitize(SecurityContext.HTML, new MathRenderPipe().transform(texto)) ?? '';
    return div;
  });

  it('numera los problemas de práctica en su propio párrafo y no toca otras negritas', () => {
    const el = dibujar('$\\textbf{1.}$ Primero\n$\\textbf{2.}$ Segundo\n\n$\\textbf{1. Una única solución}$, cuando\n\n$\\textbf{Ejemplo 1:}$ Resuelva');
    expect([...el.querySelectorAll('.numero-problema')].map(x => x.textContent)).toEqual(['1', '2']);
    expect(el.children.length).toBe(4);
    expect(el.querySelector('strong')?.textContent).toBe('1. Una única solución');
    expect(el.querySelectorAll('.etiqueta-ejemplo').length).toBe(1);
  });
});
