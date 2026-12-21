import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { SolicitudesService, Solicitud } from '../../../core/services/solicitudes/solicitudes.service';
import { CAPITULOS, CAPITULO_NO_SEGURO, nombreCapitulo } from '../../../core/data/capitulos';
import { Banner } from '../../../shared/components/banner/banner';
import { Icono } from '../../../shared/components/icono/icono';
import { Ilustracion } from '../../../shared/components/ilustracion/ilustracion';
import { VisorFoto } from '../../../shared/components/solicitud/visor-foto';
import { HojaSolicitud } from '../../../shared/components/solicitud/hoja-solicitud';
import { ResponderSolicitud } from '../../../shared/components/solicitud/responder-solicitud';
import { aFecha, codigoSolicitud, tiempoDesde, tiempoMedioRespuesta } from '../../../shared/components/solicitud/solicitud-util';

interface Actividad { texto: string; quien: string; fecha: Date; tipo: 'envio' | 'respuesta' }

/** Panel del tutor: resumen, lo que falta responder, solicitudes por capítulo y actividad reciente. */
@Component({
  selector: 'app-panel-page',
  standalone: true,
  imports: [DatePipe, RouterLink, Banner, Icono, Ilustracion, VisorFoto, HojaSolicitud, ResponderSolicitud],
  templateUrl: './panel-page.html',
})
export class PanelPage implements OnInit, OnDestroy {

  private solicitudesService = inject(SolicitudesService);

  cargando = signal(true);
  errorCarga = signal(false);
  solicitudes = signal<Solicitud[]>([]);

  foto = signal<{ src: string; titulo: string } | null>(null);
  hoja = signal<Solicitud | null>(null);
  responder = signal<Solicitud | null>(null);

  readonly nombreCapitulo = nombreCapitulo;
  readonly codigo = codigoSolicitud;
  readonly aFecha = aFecha;
  readonly tiempoDesde = tiempoDesde;

  /** Pendientes, la más antigua primero */
  pendientes = computed(() => this.solicitudes()
    .filter(s => s.estado === 'Pendiente')
    .sort((a, b) => (aFecha(a.fecha_creacion)?.getTime() ?? 0) - (aFecha(b.fecha_creacion)?.getTime() ?? 0)));
  respondidas = computed(() => this.solicitudes().filter(s => s.estado === 'Respondida'));
  estudiantes = computed(() => new Set(this.solicitudes().map(s => s.uid_estudiante)).size);
  tiempoMedio = computed(() => tiempoMedioRespuesta(this.respondidas()));

  subtitulo = computed(() => {
    const p = this.pendientes();
    if (!p.length) return 'Todo al día, sin solicitudes pendientes';
    const antigua = tiempoDesde(aFecha(p[0].fecha_creacion));
    return `Tienes ${p.length} ${p.length === 1 ? 'solicitud' : 'solicitudes'} por responder` +
      (antigua ? `, la más antigua es de ${antigua === 'hoy' ? 'hoy' : 'hace ' + antigua}` : '');
  });

  porCapitulo = computed(() => {
    const filas = [...CAPITULOS.filter(c => c.disponible).map(c => ({ id: c.id, nombre: `Cap. ${c.id} · ${c.titulo}` })),
      { id: CAPITULO_NO_SEGURO, nombre: 'No indicado' }]
      .map(c => ({ ...c, total: this.solicitudes().filter(s => s.capitulo === c.id).length }));
    const max = Math.max(1, ...filas.map(f => f.total));
    return filas.map(f => ({ ...f, ancho: (f.total / max) * 100 }));
  });

  actividad = computed<Actividad[]>(() => this.solicitudes()
    .flatMap(s => {
      const eventos: Actividad[] = [];
      const enviada = aFecha(s.fecha_creacion);
      const respondida = aFecha(s.fecha_respuesta);
      if (enviada) eventos.push({ quien: s.nombre_estudiante, texto: `envió ${codigoSolicitud(s)} (${nombreCapitulo(s.capitulo)})`, fecha: enviada, tipo: 'envio' });
      if (respondida) eventos.push({ quien: s.nombre_estudiante, texto: `Respondiste ${codigoSolicitud(s)}${s.respuestaVideoUrl ? ' con video' : ''} a`, fecha: respondida, tipo: 'respuesta' });
      return eventos;
    })
    .sort((a, b) => b.fecha.getTime() - a.fecha.getTime())
    .slice(0, 6));

  private dejarDeEscuchar?: () => void;

  ngOnInit() {
    // En tiempo real: una solicitud nueva aparece sin recargar la página.
    this.dejarDeEscuchar = this.solicitudesService.escucharTodasLasSolicitudes(
      todas => {
        this.solicitudes.set(todas);
        this.errorCarga.set(false);
        this.cargando.set(false);
      },
      error => {
        console.error('Error al cargar las solicitudes:', error);
        this.errorCarga.set(true);
        this.cargando.set(false);
      },
    );
  }

  ngOnDestroy() {
    this.dejarDeEscuchar?.();
  }

  esAntigua(s: Solicitud) {
    const f = aFecha(s.fecha_creacion);
    return !!f && Date.now() - f.getTime() >= 2 * 864e5;
  }
}
