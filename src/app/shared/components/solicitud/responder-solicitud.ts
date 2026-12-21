import { Component, OnDestroy, computed, inject, input, output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';

import { Solicitud, SolicitudesService } from '../../../core/services/solicitudes/solicitudes.service';
import { CloudinaryService, validarImagen } from '../../../core/services/cloudinary/cloudinary.service';
import { nombreCapitulo } from '../../../core/data/capitulos';
import { Icono } from '../icono/icono';
import { VisorFoto } from './visor-foto';
import { aFecha, codigoSolicitud } from './solicitud-util';

/** Ventana «Responder solicitud» del tutor: texto, foto obligatoria y enlace de video opcional. */
@Component({
  selector: 'app-responder-solicitud',
  imports: [DatePipe, Icono, VisorFoto],
  host: { '(document:keydown.escape)': 'cerrarSiSePuede()' },
  template: `
  <div class="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-stone-950/50 p-4" (click)="cerrarSiSePuede()">
    <div role="dialog" aria-modal="true" aria-labelledby="titulo-responder" (click)="$event.stopPropagation()"
      class="w-full max-w-xl overflow-hidden rounded-[20px] bg-white shadow-2xl">
      <div class="flex items-start justify-between gap-3 border-b border-stone-200 px-6 py-4">
        <div>
          <p class="text-xs font-semibold tracking-[0.2em] text-blue-600">RESPONDER SOLICITUD</p>
          <h3 id="titulo-responder" class="text-lg font-bold text-stone-900">{{ codigo() }} · {{ solicitud().nombre_estudiante }}</h3>
        </div>
        <button type="button" class="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100" aria-label="Cerrar" (click)="cerrarSiSePuede()"><app-icono nombre="cerrar" /></button>
      </div>

      <div class="max-h-[calc(100dvh-12rem)] overflow-y-auto px-6 py-5">
        <div class="mb-5 flex gap-4">
          <div class="text-center text-[11.5px] font-medium text-stone-500">
            <button type="button" class="miniatura" (click)="verFoto.set(true)" aria-label="Ver la foto del estudiante"><img [src]="solicitud().imagen_url" alt="Foto del ejercicio"></button>
            Ver completa
          </div>
          <div class="min-w-0 flex-1 text-sm">
            <p class="text-stone-500">Capítulo <strong class="font-semibold text-stone-800">{{ capitulo() }}</strong></p>
            @if (enviada(); as f) { <p class="text-stone-500">Enviada <strong class="font-semibold text-stone-800">{{ f | date: "d 'de' MMM, HH:mm" }}</strong></p> }
            <p class="mt-2 whitespace-pre-line break-words text-stone-700">{{ solicitud().descripcion }}</p>
          </div>
        </div>

        <label for="r-texto" class="etiqueta-campo">Respuesta</label>
        <textarea id="r-texto" rows="4" class="campo mb-4 min-h-[110px] resize-y leading-normal" placeholder="Explica el procedimiento o los pasos clave"
          [value]="texto()" (input)="texto.set($any($event.target).value)" [disabled]="enviando()"></textarea>

        <p class="etiqueta-campo">Foto de la resolución <span class="text-red-600">*</span></p>
        <input #archivo type="file" accept="image/png, image/jpeg" class="hidden" (change)="elegirFoto($event)">
        @if (vistaPrevia()) {
        <div class="flex items-center gap-3.5 rounded-xl border border-green-200 bg-green-50 p-3 text-green-700">
          <img [src]="vistaPrevia()" alt="" class="h-14 w-14 rounded-lg border border-green-200 object-cover">
          <span class="min-w-0 flex-1"><strong class="block truncate text-sm font-semibold">{{ nombreFoto() }}</strong><span class="text-[13px]">Lista para enviar</span></span>
          <button type="button" class="btn-suave" (click)="archivo.click()" [disabled]="enviando()">Cambiar</button>
        </div>
        } @else {
        <button type="button" (click)="archivo.click()" class="w-full rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 p-4 text-center text-[13.5px] text-stone-600 transition-colors hover:border-stone-500 hover:bg-stone-100">
          <span class="inline-flex text-stone-500"><app-icono nombre="subir" [tam]="22" /></span>
          <strong class="mb-0.5 mt-1 block text-sm font-semibold text-stone-800">Toca para elegir la imagen</strong>JPG o PNG · máximo 10 MB
        </button>
        }
        <p class="mb-4 mt-1.5 text-[13px] text-stone-500">Si la resolución es un video, sube la portada del video y pega el enlace abajo</p>

        <label for="r-video" class="etiqueta-campo">Enlace del video <span class="font-normal text-stone-500">(opcional)</span></label>
        <input id="r-video" type="url" class="campo" placeholder="https://youtu.be/…" [value]="video()" (input)="video.set($any($event.target).value)" [disabled]="enviando()">

        @if (error()) { <p role="alert" class="mt-3 text-[13px] font-medium text-red-700">{{ error() }}</p> }
      </div>

      <div class="flex justify-end gap-2.5 border-t border-stone-200 bg-stone-50 px-6 py-3.5">
        <button type="button" class="btn-suave px-4 py-2" (click)="cerrarSiSePuede()" [disabled]="enviando()">Cancelar</button>
        <button type="button" (click)="enviar()" [disabled]="enviando()"
          class="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60">
          @if (enviando()) { <span class="loading loading-spinner loading-xs"></span> Enviando } @else { <app-icono nombre="enviar" [tam]="15" /> Enviar respuesta }
        </button>
      </div>
    </div>
  </div>
  @if (verFoto()) {
  <app-visor-foto [src]="solicitud().imagen_url" [titulo]="'Foto del estudiante · ' + codigo()" (cerrar)="verFoto.set(false)" />
  }`,
})
export class ResponderSolicitud implements OnDestroy {
  solicitud = input.required<Solicitud>();
  cerrar = output<void>();
  respondida = output<void>();

  private solicitudesService = inject(SolicitudesService);
  private cloudinaryService = inject(CloudinaryService);

  texto = signal('');
  video = signal('');
  error = signal('');
  enviando = signal(false);
  verFoto = signal(false);
  private archivo: File | null = null;
  nombreFoto = signal('');
  vistaPrevia = signal('');

  codigo = computed(() => codigoSolicitud(this.solicitud()));
  capitulo = computed(() => nombreCapitulo(this.solicitud().capitulo));
  enviada = computed(() => aFecha(this.solicitud().fecha_creacion));

  cerrarSiSePuede() {
    if (this.verFoto()) return;
    if (!this.enviando()) this.cerrar.emit();
  }

  elegirFoto(event: Event) {
    const campo = event.target as HTMLInputElement;
    const file = campo.files?.[0];
    campo.value = '';
    if (!file) return;
    const problema = validarImagen(file);
    if (problema) return this.error.set(problema);
    this.error.set('');
    this.archivo = file;
    this.nombreFoto.set(file.name);
    if (this.vistaPrevia()) URL.revokeObjectURL(this.vistaPrevia());
    this.vistaPrevia.set(URL.createObjectURL(file));
  }

  async enviar() {
    const texto = this.texto().trim();
    const video = this.video().trim();
    if (!texto) return this.error.set('Escribe una respuesta');
    if (!this.archivo) return this.error.set('Adjunta la foto de la resolución o la portada del video');
    if (video && !/^https:\/\/\S+$/.test(video)) return this.error.set('El enlace del video debe empezar con https://');

    this.error.set('');
    this.enviando.set(true);
    try {
      // La foto es obligatoria: si no se sube, la respuesta no se guarda.
      const url = await this.cloudinaryService.subirImagen(this.archivo);
      if (!url) {
        this.error.set('No se pudo subir la foto. Revisa tu conexión e inténtalo de nuevo');
        return;
      }
      await this.solicitudesService.responderSolicitud(this.solicitud().id!, texto, url, video);
      this.enviando.set(false);
      this.respondida.emit();
      this.cerrar.emit();
    } catch (e) {
      console.error('Error al enviar la respuesta:', e);
      this.error.set(video
        ? 'No se pudo enviar. Si es por el enlace del video, publica las reglas nuevas de Firestore'
        : 'No se pudo enviar la respuesta. Inténtalo de nuevo');
    } finally {
      this.enviando.set(false);
    }
  }

  ngOnDestroy() {
    if (this.vistaPrevia()) URL.revokeObjectURL(this.vistaPrevia());
  }
}
