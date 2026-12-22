import { Component, inject, signal, computed, effect, DestroyRef } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

import { CapitulosService, Capitulo, Subtema } from '../../../../core/services/capitulos/capitulos.service';
import { Auth } from '../../../../core/services/auth/auth';
import { CAPITULOS, ICONO_CAPITULO, INFO_SUBTEMAS } from '../../../../core/data/capitulos';
import { HERRAMIENTA_DE_SUBTEMA } from '../../../../core/data/herramientas';
import { CANAL_YOUTUBE, materialesDelCapitulo } from '../../../../core/data/materiales';
import { MathRenderPipe } from '../../../../shared/pipes/math-render.pipe';
import { Banner } from '../../../../shared/components/banner/banner';
import { Icono } from '../../../../shared/components/icono/icono';
import { Ilustracion, NombreIlustracion } from '../../../../shared/components/ilustracion/ilustracion';

const ENLACE = /^https?:\/\//;

@Component({
  selector: 'app-capitulo-page',
  standalone: true,
  imports: [NgTemplateOutlet, RouterLink, MathRenderPipe, Banner, Icono, Ilustracion],
  templateUrl: './capitulo-page.html',
})
export class CapituloPage {
  private route = inject(ActivatedRoute);
  private capitulosService = inject(CapitulosService);
  auth = inject(Auth);

  capituloId = toSignal(
    this.route.paramMap.pipe(map(params => params.get('id') ?? '1')),
    { initialValue: '1' }
  );

  cargando = signal(true);
  error = signal(false);
  capitulo = signal<Capitulo | null>(null);
  /** Subtema que se está leyendo: se marca en el índice */
  actual = signal('');

  /** Nombre y descripción de respaldo mientras carga o si el capítulo no existe */
  private info = computed(() => CAPITULOS.find(c => c.id === this.capituloId()));
  titulo = computed(() => this.capitulo()?.titulo || this.info()?.titulo || 'Capítulo ' + this.capituloId());
  descripcion = computed(() => this.capitulo()?.descripcion || this.info()?.descripcion || '');
  subtitulo = computed(() => {
    const n = this.capitulo()?.subtemas?.length ?? 0;
    return n ? `${this.descripcion()} · ${n} subtemas` : this.descripcion();
  });
  icono = computed(() => ICONO_CAPITULO[this.capituloId()] ?? 'libro');
  ilustracion = computed(() => ('c' + this.capituloId()) as NombreIlustracion);
  esEstudiante = computed(() => this.auth.isLoggedIn() && !this.auth.isAdmin());

  private materiales = computed(() => materialesDelCapitulo(this.capituloId()));
  solucionario = computed(() => this.materiales().find(m => m.tipo === 'solucionario' && m.alcance === this.capituloId()));
  diapositivas = computed(() => this.materiales().find(m => m.tipo === 'diapositivas'));

  private posicion = computed(() => CAPITULOS.findIndex(c => c.id === this.capituloId()));
  anterior = computed(() => (this.posicion() > 0 ? CAPITULOS[this.posicion() - 1] : undefined));
  siguiente = computed(() => (this.posicion() >= 0 ? CAPITULOS[this.posicion() + 1] : undefined));

  /** Evita que una respuesta lenta de un capítulo anterior pise al actual */
  private ultimaCarga = 0;
  /** Tras un clic en el índice, el scroll suave no cambia la marca mientras se mueve */
  private bloqueoHasta = 0;

  constructor() {
    // Angular reutiliza la página al pasar de /capitulo/1 a /capitulo/2:
    // por eso se recarga cada vez que cambia el id, no solo al iniciar.
    effect(() => {
      void this.cargarCapitulo(this.capituloId());
    });

    if (typeof window !== 'undefined') {
      const alMover = () => this.marcarSubtemaVisible();
      window.addEventListener('scroll', alMover, { passive: true });
      inject(DestroyRef).onDestroy(() => window.removeEventListener('scroll', alMover));
    }
  }

  async cargarCapitulo(id: string) {
    const carga = ++this.ultimaCarga;
    this.cargando.set(true);
    this.error.set(false);

    try {
      const data = await this.capitulosService.obtenerCapitulo(id);
      if (carga !== this.ultimaCarga) return;
      this.capitulo.set(data);
      this.actual.set(data?.subtemas?.[0]?.numero ?? '');
    } catch (error) {
      if (carga !== this.ultimaCarga) return;
      console.error('Error al cargar el capítulo:', error);
      this.capitulo.set(null);
      this.error.set(true);
    }

    this.cargando.set(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }

  idSubtema(numero: string) {
    return 'subtema-' + numero.replace('.', '-');
  }

  /** Herramienta de la calculadora que corresponde al subtema */
  herramienta(numero: string) {
    return HERRAMIENTA_DE_SUBTEMA[numero];
  }

  infoSubtema(numero: string) {
    return INFO_SUBTEMAS[numero];
  }

  /** Ejercicios propuestos del subtema: el enlace de Drive que el tutor pone en Contenido (pdfUrl) */
  ejercicios(subtema: Subtema): string | null {
    const url = (subtema.pdfUrl ?? '').trim();
    return ENLACE.test(url) ? url : null;
  }

  /** Solo un video propio del subtema: el enlace general del canal no cuenta (aún no hay videos grabados) */
  video(subtema: Subtema): string | null {
    const url = (subtema.youtubeUrl ?? '').trim();
    if (!ENLACE.test(url) || url.replace(/\/$/, '') === CANAL_YOUTUBE) return null;
    return url;
  }

  irASubtema(numero: string) {
    const elemento = document.getElementById(this.idSubtema(numero));
    if (!elemento) return;
    this.bloqueoHasta = Date.now() + 900;
    this.actual.set(numero);
    elemento.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Marca en el índice el último subtema cuyo título ya pasó por la parte de arriba */
  private marcarSubtemaVisible() {
    const subtemas = this.capitulo()?.subtemas;
    if (!subtemas?.length || Date.now() < this.bloqueoHasta) return;

    const limite = window.innerWidth < 1280 ? 170 : 140;
    let actual = subtemas[0].numero;
    for (const s of subtemas) {
      const el = document.getElementById(this.idSubtema(s.numero));
      if (el && el.getBoundingClientRect().top <= limite) actual = s.numero;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      actual = subtemas[subtemas.length - 1].numero;
    }
    if (actual !== this.actual()) this.actual.set(actual);
  }
}
