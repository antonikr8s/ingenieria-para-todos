import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { CapitulosService, Subtema } from '../../../core/services/capitulos/capitulos.service';
import { CANAL_YOUTUBE } from '../../../core/data/materiales';
import { Banner } from '../../../shared/components/banner/banner';
import { Icono } from '../../../shared/components/icono/icono';
import { Ilustracion } from '../../../shared/components/ilustracion/ilustracion';
import { MathRenderPipe } from '../../../shared/pipes/math-render.pipe';

const PENDIENTE = 'Próximamente...';
const esPendiente = (t: string) => /^Próximamente/i.test(t.trim());

export type EstadoCampo = { tipo: 'vacio' | 'ok' | 'aviso' | 'error'; texto: string };

export function revisarPdf(url: string): EstadoCampo {
  const u = url.trim();
  if (!u) return { tipo: 'vacio', texto: 'Vacío: el botón no se muestra' };
  if (!/^https:\/\/\S+$/.test(u)) return { tipo: 'error', texto: 'Debe ser un enlace que empiece con https://' };
  return { tipo: 'ok', texto: 'El botón «Ejercicios (PDF)» se muestra' };
}

export function revisarVideo(url: string): EstadoCampo {
  const u = url.trim();
  if (!u) return { tipo: 'vacio', texto: 'Vacío: el botón no se muestra' };
  if (u.replace(/\/$/, '') === CANAL_YOUTUBE) return { tipo: 'aviso', texto: 'Es el enlace del canal, no el de un video: el botón no se muestra' };
  if (!/^https:\/\/((www\.|m\.)?youtube\.com|youtu\.be)\/\S+$/.test(u)) return { tipo: 'error', texto: 'Debe ser un enlace de YouTube, como https://youtu.be/…' };
  return { tipo: 'ok', texto: 'El botón «Ver video» se muestra' };
}

/** Bloques abiertos sin cerrar (o al revés): se verían como texto suelto */
export function bloquesSinCerrar(texto: string): string[] {
  const veces = (t: string) => texto.split(t).length - 1;
  return ['DEFINICION', 'TEOREMA', 'PREGUNTAS'].filter(b => veces(`[${b}]`) !== veces(`[/${b}]`));
}

/** Tutor: edita el PDF, el video y la teoría de un subtema, con vista previa. */
@Component({
  selector: 'app-editar-subtema-page',
  imports: [RouterLink, Banner, Icono, Ilustracion, MathRenderPipe],
  host: { '(window:beforeunload)': 'avisarAlCerrar($event)' },
  templateUrl: './editar-subtema-page.html',
})
export class EditarSubtemaPage {
  private ruta = inject(ActivatedRoute).snapshot.paramMap;
  private capitulosService = inject(CapitulosService);
  private area = viewChild<ElementRef<HTMLTextAreaElement>>('area');

  readonly capitulo = this.ruta.get('capitulo') ?? '';
  readonly numero = this.ruta.get('subtema') ?? '';

  cargando = signal(true);
  guardando = signal(false);
  guardado = signal(false);
  error = signal('');
  original = signal<Subtema | null>(null);

  pdf = signal('');
  video = signal('');
  teoria = signal('');

  estadoPdf = computed(() => revisarPdf(this.pdf()));
  estadoVideo = computed(() => revisarVideo(this.video()));
  sinCerrar = computed(() => bloquesSinCerrar(this.teoria()));
  hayErrores = computed(() => this.estadoPdf().tipo === 'error' || this.estadoVideo().tipo === 'error');
  /** Lo que se vería si se guardara ahora */
  vista = computed(() => this.teoria().trim() || PENDIENTE);

  private inicial = signal('');
  private huella = computed(() => JSON.stringify([this.pdf().trim(), this.video().trim(), this.teoria()]));
  hayCambios = computed(() => !!this.original() && this.huella() !== this.inicial());

  readonly piezas = [
    { nombre: 'Ejemplo', texto: '$\\textbf{Ejemplo 1:}$ ' },
    { nombre: 'Definición', texto: '[DEFINICION]\n$\\textbf{DEFINICION: }$ \n[/DEFINICION]' },
    { nombre: 'Teorema', texto: '[TEOREMA]\n$\\textbf{TEOREMA 1: }$ \n[/TEOREMA]' },
    { nombre: 'Recuadro', texto: '[PREGUNTAS]\n\n[/PREGUNTAS]' },
    { nombre: 'Problema', texto: '$\\textbf{1.}$ ' },
    { nombre: 'Matriz', texto: '$$\n\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}\n$$' },
  ];

  constructor() {
    void this.cargar();
  }

  async cargar() {
    this.cargando.set(true);
    this.error.set('');
    try {
      const datos = await this.capitulosService.obtenerCapitulo(this.capitulo);
      const s = datos?.subtemas?.find(x => x.numero === this.numero) ?? null;
      this.original.set(s);
      if (s) {
        // Los textos de relleno («descargar», «Próximamente...») se muestran como casillas vacías
        const enlace = (u: string | undefined) => (/^https?:\/\//.test((u ?? '').trim()) ? u!.trim() : '');
        this.pdf.set(enlace(s.pdfUrl));
        this.video.set(enlace(s.youtubeUrl));
        this.teoria.set(esPendiente(s.ejemplosTexto ?? '') ? '' : s.ejemplosTexto ?? '');
        this.inicial.set(this.huella());
      }
    } catch (e) {
      console.error('Error al abrir el subtema:', e);
      this.error.set('No se pudo abrir el subtema. Revisa tu conexión y recarga la página');
    }
    this.cargando.set(false);
  }

  editar(campo: 'pdf' | 'video' | 'teoria', valor: string) {
    this[campo].set(valor);
    this.guardado.set(false);
  }

  insertar(pieza: string) {
    const el = this.area()?.nativeElement;
    if (!el) return;
    el.setRangeText(pieza, el.selectionStart, el.selectionEnd, 'end');
    el.focus();
    this.editar('teoria', el.value);
  }

  async guardar() {
    const original = this.original();
    if (!original || this.guardando() || this.hayErrores() || !this.hayCambios()) return;
    this.guardando.set(true);
    this.error.set('');
    const huella = this.huella();
    const cambios = { pdfUrl: this.pdf().trim(), youtubeUrl: this.video().trim(), ejemplosTexto: this.vista() };
    try {
      this.original.set(await this.capitulosService.guardarSubtema(this.capitulo, original, cambios));
      this.inicial.set(huella);
      this.guardado.set(true);
    } catch (e) {
      console.error('Error al guardar el subtema:', e);
      this.error.set(e instanceof Error && e.message === 'SUBTEMA_CAMBIADO'
        ? 'Este subtema se cambió en otro lugar mientras lo editabas. Copia tu texto, recarga la página y vuelve a pegarlo'
        : 'No se pudo guardar. Tus cambios siguen aquí: revisa tu conexión e inténtalo de nuevo');
    }
    this.guardando.set(false);
  }

  puedeSalir() {
    return !this.hayCambios() || window.confirm('Tienes cambios sin guardar. ¿Salir de todos modos?');
  }

  avisarAlCerrar(e: BeforeUnloadEvent) {
    if (this.hayCambios()) e.preventDefault();
  }
}
