import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CapitulosService, Subtema } from '../../../core/services/capitulos/capitulos.service';
import { CAPITULOS, CapituloInfo } from '../../../core/data/capitulos';
import { CANAL_YOUTUBE, materialesDelCapitulo } from '../../../core/data/materiales';
import { Banner } from '../../../shared/components/banner/banner';
import { Icono } from '../../../shared/components/icono/icono';
import { Ilustracion } from '../../../shared/components/ilustracion/ilustracion';
import { ENLACE_VALIDO } from '../../../shared/components/solicitud/solicitud-util';

/** ok = listo · canal = solo el enlace general del canal · no = falta · invalido = hay texto pero no es un enlace */
export type EstadoEnlace = 'ok' | 'canal' | 'no' | 'invalido';

export interface EstadoSubtema {
  numero: string;
  titulo: string;
  teoria: boolean;
  video: EstadoEnlace;
  pdf: EstadoEnlace;
}

export interface EstadoCapitulo {
  info: CapituloInfo;
  cargado: boolean;
  subtemas: EstadoSubtema[];
  diapositivas: boolean;
  solucionario: boolean;
  porcentaje: number;
}

/** Revisa qué tiene cada subtema: teoría, video y PDF (solo lectura). */
export function revisarSubtema(capituloId: string, s: Subtema): EstadoSubtema {
  const texto = (s.ejemplosTexto ?? '').trim();
  const enDrive = materialesDelCapitulo(capituloId).some(m => m.tipo === 'ejercicios' && m.alcance === s.numero);
  const enlace = (url: string | undefined): EstadoEnlace => {
    const u = (url ?? '').trim();
    if (!u) return 'no';
    return ENLACE_VALIDO.test(u) ? 'ok' : 'invalido';
  };
  const video = enlace(s.youtubeUrl);
  const esCanal = video === 'ok' && s.youtubeUrl.trim().replace(/\/$/, '').startsWith(CANAL_YOUTUBE);
  return {
    numero: s.numero,
    titulo: s.titulo,
    teoria: !!texto && !/^Próximamente/i.test(texto),
    video: esCanal ? 'canal' : video,
    pdf: enDrive ? 'ok' : enlace(s.pdfUrl),
  };
}

function porcentaje(subtemas: EstadoSubtema[]): number {
  if (!subtemas.length) return 0;
  const puntos = subtemas.reduce((n, s) => n + (s.teoria ? 1 : 0) + (s.video === 'ok' ? 1 : 0) + (s.pdf === 'ok' ? 1 : 0), 0);
  return Math.round((puntos / (subtemas.length * 3)) * 100);
}

@Component({
  selector: 'app-contenido-page',
  standalone: true,
  imports: [RouterLink, Banner, Icono, Ilustracion],
  templateUrl: './contenido-page.html',
})
export class ContenidoPage implements OnInit {
  private capitulosService = inject(CapitulosService);

  cargando = signal(true);
  error = signal(false);
  capitulos = signal<EstadoCapitulo[]>([]);

  private todos = computed(() => this.capitulos().flatMap(c => c.subtemas));
  total = computed(() => this.todos().length);
  conTeoria = computed(() => this.todos().filter(s => s.teoria).length);
  conVideo = computed(() => this.todos().filter(s => s.video === 'ok').length);
  conPdf = computed(() => this.todos().filter(s => s.pdf === 'ok').length);
  invalidos = computed(() => this.todos().filter(s => s.video === 'invalido' || s.pdf === 'invalido'));
  porcentajeTotal = computed(() => porcentaje(this.todos()));

  async ngOnInit() {
    try {
      const resultado = await Promise.all(CAPITULOS.map(async info => {
        const datos = info.disponible ? await this.capitulosService.obtenerCapitulo(info.id) : null;
        const subtemas = (datos?.subtemas ?? []).map(s => revisarSubtema(info.id, s));
        const materiales = materialesDelCapitulo(info.id);
        return {
          info,
          cargado: !!datos,
          subtemas,
          diapositivas: materiales.some(m => m.tipo === 'diapositivas'),
          solucionario: materiales.some(m => m.tipo === 'solucionario' && m.alcance === info.id),
          porcentaje: porcentaje(subtemas),
        };
      }));
      this.capitulos.set(resultado);
    } catch (e) {
      console.error('Error al revisar el contenido:', e);
      this.error.set(true);
    }
    this.cargando.set(false);
  }
}
