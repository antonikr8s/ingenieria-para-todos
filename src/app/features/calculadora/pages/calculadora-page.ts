import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CAPITULOS } from '../../../core/data/capitulos';
import { HERRAMIENTAS } from '../../../core/data/herramientas';
import { Banner } from '../../../shared/components/banner/banner';
import { Icono } from '../../../shared/components/icono/icono';
import { Ilustracion } from '../../../shared/components/ilustracion/ilustracion';

/** Inicio de la calculadora: una tarjeta por herramienta, agrupadas por capítulo. */
@Component({
  selector: 'app-calculadora-page',
  imports: [RouterLink, Banner, Icono, Ilustracion],
  template: `
  <div class="w-full min-w-0 px-4 py-6 sm:px-8 sm:py-8 xl:px-10">
    <app-banner etiqueta="Herramientas" titulo="Calculadora de " resaltado="matrices" icono="calculadora"
      descripcion="Escribe tu matriz y mira la respuesta con cada paso, en fracciones exactas">
      <ng-container acciones>
        <a routerLink="/calculadora/sistemas" class="btn-blanco">Resolver un sistema <app-icono nombre="flecha" [tam]="16" /></a>
      </ng-container>
      <app-ilustracion imagen nombre="c2" />
    </app-banner>

    @for (g of grupos; track g.id) {
    <section class="mb-8">
      <h2 class="mb-3 flex items-center gap-2.5 text-xl font-bold text-[#0f1e3d]">
        <span class="h-6 w-1 rounded-full bg-blue-600"></span> Capítulo {{ g.id }} · {{ g.titulo }}
      </h2>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        @for (h of g.herramientas; track h.id) {
        <a [routerLink]="['/calculadora', h.id]"
          class="tarjeta-elevable group relative flex flex-col overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50/70 p-4 pt-[18px] shadow-[0_2px_8px_-4px_#1e3a8a26] hover:border-stone-900">
          <span class="absolute inset-x-0 top-0 h-[3px] bg-[#0f1e3d] transition-colors group-hover:bg-black"></span>
          <span class="flex flex-1 items-start gap-3">
            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-100/70 text-blue-700"><app-icono [nombre]="h.icono" [tam]="22" /></span>
            <span class="min-w-0">
              <strong class="block text-[16px] font-bold leading-snug text-[#0f1e3d]">{{ h.titulo }}</strong>
              <span class="mt-1 block text-[13.5px] leading-snug text-slate-600">{{ h.descripcion }}</span>
            </span>
          </span>
          <span class="mt-3 flex items-center justify-between">
            <span class="rounded-lg bg-green-100/80 px-2.5 py-1 text-[12.5px] font-semibold text-green-800">{{ h.secciones.includes(' y ') ? 'Secciones' : 'Sección' }} {{ h.secciones }}</span>
            <span class="grid h-8 w-8 place-items-center rounded-full bg-white text-blue-600 shadow-[0_2px_6px_#1e3a8a33] transition-colors group-hover:bg-stone-900 group-hover:text-white"><app-icono nombre="flecha" [tam]="16" /></span>
          </span>
        </a>
        }
      </div>
    </section>
    }
  </div>`,
})
export class CalculadoraPage {
  grupos = CAPITULOS.map(c => ({ ...c, herramientas: HERRAMIENTAS.filter(h => h.capitulo === c.id) }));
}
