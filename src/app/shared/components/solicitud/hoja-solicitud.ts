import { Component, ElementRef, OnDestroy, OnInit, computed, inject, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';

import { Solicitud } from '../../../core/services/solicitudes/solicitudes.service';
import { nombreCapitulo } from '../../../core/data/capitulos';
import { Icono } from '../icono/icono';
import { aFecha, codigoSolicitud, ENLACE_VALIDO } from './solicitud-util';

/**
 * Hoja «Ver todo» de una solicitud, lista para «Imprimir / Guardar PDF» (como printableReport.ts de NeoLab).
 * Se mueve al final de <body> para que al imprimir solo salga la hoja (ver «@media print» en styles.css).
 */
@Component({
  selector: 'app-hoja-solicitud',
  imports: [DatePipe, Icono],
  host: { '(document:keydown.escape)': 'cerrar.emit()' },
  template: `
  <div class="hoja fixed inset-0 z-[90] overflow-y-auto bg-zinc-100 px-4 pb-12 pt-6" role="dialog" aria-modal="true" aria-label="Solicitud completa">
    <div class="hoja-herramientas mx-auto mb-4 flex max-w-[860px] justify-end gap-2.5">
      <button type="button" (click)="cerrar.emit()"
        class="rounded-full border border-red-200 bg-white px-[18px] py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50">Cerrar</button>
      <button type="button" (click)="imprimir()"
        class="inline-flex items-center gap-2 rounded-full bg-[#17152b] px-[18px] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#27243d]">
        <app-icono nombre="imprimir" [tam]="16" /> Imprimir / Guardar PDF
      </button>
    </div>

    <article class="hoja-papel mx-auto max-w-[860px] rounded-[20px] bg-white px-6 py-8 shadow-[0_10px_30px_#1c19171f] sm:px-11 sm:py-11">
      <div class="flex items-start justify-between gap-5">
        <div class="flex items-center gap-3">
          <img src="/assets/logo-IPT.jpeg" alt="" class="h-14 w-14 rounded-xl">
          <div>
            <div class="font-mono text-[15px] font-bold leading-tight tracking-[0.12em] text-stone-900">INGENIERÍA <span class="text-blue-600">PARA TODOS</span></div>
            <div class="mt-1 text-[13px] text-stone-500">Plataforma para aprender Álgebra Lineal</div>
          </div>
        </div>
        <div class="text-right text-[13px] text-stone-500">Generado el<b class="block font-semibold text-stone-900">{{ ahora | date: 'dd/MM/yyyy, HH:mm' }}</b></div>
      </div>

      <p class="mt-5 text-[12.5px] font-semibold uppercase tracking-[0.3em] text-blue-600">Solicitud de ejercicio</p>
      <h2 class="mb-4 mt-1 border-b-2 border-[#0b1d47] pb-4 text-[28px] font-extrabold text-stone-900">Solicitud {{ codigo() }}</h2>

      <h3 class="titulo-hoja">Datos de la solicitud</h3>
      <dl class="text-[14.5px]">
        <div class="fila-hoja"><dt>Estudiante</dt><dd>{{ solicitud().nombre_estudiante }}</dd></div>
        <div class="fila-hoja"><dt>Correo</dt><dd class="break-all">{{ solicitud().correo_estudiante }}</dd></div>
        <div class="fila-hoja"><dt>Capítulo</dt><dd>{{ capitulo() }}</dd></div>
        <div class="fila-hoja"><dt>Estado</dt><dd>
          <span class="rounded-full border px-2.5 py-0.5 text-xs font-semibold"
            [class]="respondida() ? 'border-green-200 bg-green-50 text-green-700' : 'border-orange-200 bg-orange-50 text-orange-700'">{{ solicitud().estado }}</span>
        </dd></div>
        <div class="fila-hoja"><dt>Enviada</dt><dd>{{ (enviada() | date: "d 'de' MMMM 'de' y, HH:mm") ?? '—' }}</dd></div>
        <div class="fila-hoja"><dt>Respondida</dt><dd>{{ (respondidaEl() | date: "d 'de' MMMM 'de' y, HH:mm") ?? '—' }}</dd></div>
      </dl>

      <h3 class="titulo-hoja">Ejercicio enviado</h3>
      <p class="mb-3 whitespace-pre-line break-words text-[15px] leading-relaxed text-stone-800">{{ solicitud().descripcion }}</p>
      @if (solicitud().imagen_url) {
      <div class="foto-hoja"><img [src]="solicitud().imagen_url" alt="Foto del ejercicio" class="h-auto w-full"></div>
      }

      <h3 class="titulo-hoja">Respuesta del tutor</h3>
      @if (respondida()) {
      <p class="mb-3 whitespace-pre-line break-words text-[15px] leading-relaxed text-stone-800">{{ solicitud().respuesta }}</p>
      @if (video(); as url) {
      <p class="mb-3 inline-flex items-center gap-2 break-all text-sm font-semibold text-red-700"><app-icono nombre="play" [tam]="16" /> Video de la resolución: {{ url }}</p>
      }
      @if (solicitud().respuestaImagenUrl) {
      <div class="foto-hoja"><img [src]="solicitud().respuestaImagenUrl" alt="Foto de la resolución" class="h-auto w-full"></div>
      }
      } @else {
      <p class="text-[15px] text-orange-700">Pendiente de respuesta</p>
      }

      <div class="mt-7 border-t border-stone-200 pt-3.5 text-center text-xs text-stone-500">Ingeniería para Todos · ingenieria-para-todos.vercel.app</div>
    </article>
  </div>`,
})
export class HojaSolicitud implements OnInit, OnDestroy {
  solicitud = input.required<Solicitud>();
  cerrar = output<void>();

  private elemento = inject(ElementRef<HTMLElement>);
  readonly ahora = new Date();

  codigo = computed(() => codigoSolicitud(this.solicitud()));
  capitulo = computed(() => nombreCapitulo(this.solicitud().capitulo));
  respondida = computed(() => this.solicitud().estado === 'Respondida');
  enviada = computed(() => aFecha(this.solicitud().fecha_creacion));
  respondidaEl = computed(() => aFecha(this.solicitud().fecha_respuesta));
  video = computed(() => {
    const url = this.solicitud().respuestaVideoUrl ?? '';
    return ENLACE_VALIDO.test(url) ? url : null;
  });

  ngOnInit() {
    document.body.appendChild(this.elemento.nativeElement);
    document.body.style.overflow = 'hidden';
  }

  ngOnDestroy() {
    document.body.style.overflow = '';
    this.elemento.nativeElement.remove();
  }

  imprimir() {
    window.print();
  }
}
