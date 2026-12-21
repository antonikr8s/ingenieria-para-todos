import { Component, input } from '@angular/core';
import { Icono, NombreIcono } from '../icono/icono';

/**
 * Banner azul de cada página (prototipo v4): icono, etiqueta, título, descripción,
 * botones (contenido con el atributo «acciones») y una imagen a la derecha (atributo «imagen»).
 * La imagen es un dibujo por ahora; luego será la imagen de nanoBanana.
 */
@Component({
  selector: 'app-banner',
  imports: [Icono],
  template: `
  <section class="banner-ipt relative mb-6 flex items-center justify-between gap-6 overflow-hidden rounded-[20px] text-white"
    [class]="compacto() ? 'min-h-[150px] px-6 py-6 sm:px-8' : 'min-h-[200px] px-6 py-7 sm:px-9 sm:py-8'">
    <div class="relative z-[1] max-w-2xl">
      @if (icono()) {
      <div class="mb-3.5 grid h-[46px] w-[46px] place-items-center rounded-xl border border-white/20 bg-white/10">
        <app-icono [nombre]="icono()!" [tam]="22" />
      </div>
      }
      <p class="text-[13px] font-semibold uppercase tracking-[0.3em] text-blue-300">{{ etiqueta() }}</p>
      <h1 class="mb-2 mt-1.5 font-extrabold leading-tight tracking-tight"
        [class]="compacto() ? 'text-[26px] sm:text-[28px]' : 'text-[28px] sm:text-[34px]'">
        {{ titulo() }}@if (resaltado()) { <span class="text-blue-300">{{ resaltado() }}</span> }
      </h1>
      @if (descripcion()) {
      <p class="text-[15.5px] leading-relaxed text-slate-300">{{ descripcion() }}</p>
      }
      <div class="mt-5 flex flex-wrap items-center gap-2.5 empty:hidden"><ng-content select="[acciones]" /></div>
    </div>
    <div class="relative hidden shrink-0 md:grid md:place-items-center"
      [class]="compacto() ? 'h-[130px] w-[260px]' : 'h-[150px] w-[260px] xl:h-[190px] xl:w-[340px]'">
      <ng-content select="[imagen]" />
    </div>
  </section>`,
})
export class Banner {
  etiqueta = input.required<string>();
  titulo = input.required<string>();
  /** Parte final del título en azul claro («Álgebra Lineal») */
  resaltado = input('');
  descripcion = input('');
  icono = input<NombreIcono | null>(null);
  compacto = input(false);
}
