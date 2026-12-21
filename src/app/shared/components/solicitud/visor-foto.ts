import { Component, input, output, signal } from '@angular/core';
import { Icono } from '../icono/icono';

/** Visor de foto completa: fondo oscuro, «Acercar», «Abrir original» y cerrar con Esc o tocando fuera. */
@Component({
  selector: 'app-visor-foto',
  imports: [Icono],
  host: { '(document:keydown.escape)': 'cerrar.emit()' },
  template: `
  <div class="fixed inset-0 z-[95] flex flex-col bg-stone-950/95" role="dialog" aria-modal="true" [attr.aria-label]="titulo()"
    (click)="cerrar.emit()">
    <div class="flex flex-wrap items-center gap-2.5 px-4 py-3 text-white sm:px-5" (click)="$event.stopPropagation()">
      <strong class="font-semibold">{{ titulo() }}</strong>
      <small class="hidden text-stone-400 sm:inline">Toca la imagen para acercar</small>
      <span class="flex-1"></span>
      <button type="button" class="boton-visor" (click)="zoom.set(!zoom())"><app-icono nombre="acercar" [tam]="15" /> {{ zoom() ? 'Alejar' : 'Acercar' }}</button>
      <a class="boton-visor" [href]="src()" target="_blank" rel="noopener noreferrer"><app-icono nombre="externo" [tam]="15" /> Abrir original</a>
      <button type="button" class="boton-visor px-2" aria-label="Cerrar" (click)="cerrar.emit()"><app-icono nombre="cerrar" [tam]="18" /></button>
    </div>
    <div class="flex flex-1 overflow-auto px-4 pb-6 pt-2 sm:px-5">
      <img [src]="src()" [alt]="titulo()" (click)="$event.stopPropagation(); zoom.set(!zoom())"
        class="m-auto rounded-md bg-white"
        [class]="zoom() ? 'w-[1500px] max-w-none cursor-zoom-out' : 'max-h-full max-w-full cursor-zoom-in'">
    </div>
  </div>`,
})
export class VisorFoto {
  src = input.required<string>();
  titulo = input('Foto');
  cerrar = output<void>();
  zoom = signal(false);
}
