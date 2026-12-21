import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { SolicitudesService, Solicitud } from '../../../core/services/solicitudes/solicitudes.service';
import { CAPITULOS, CAPITULO_NO_SEGURO, nombreCapitulo } from '../../../core/data/capitulos';
import { Banner } from '../../../shared/components/banner/banner';
import { Icono, NombreIcono } from '../../../shared/components/icono/icono';
import { Ilustracion } from '../../../shared/components/ilustracion/ilustracion';
import { VisorFoto } from '../../../shared/components/solicitud/visor-foto';
import { ResponderSolicitud } from '../../../shared/components/solicitud/responder-solicitud';
import { aFecha, codigoSolicitud, tiempoDesde } from '../../../shared/components/solicitud/solicitud-util';

type Filtro = 'Todas' | 'Pendiente' | 'Respondida';

/** Solicitudes del tutor: pestañas, filtro por capítulo, orden, buscador y «Responder». */
@Component({
  selector: 'app-tutor-solicitudes-page',
  standalone: true,
  imports: [DatePipe, RouterLink, Banner, Icono, Ilustracion, VisorFoto, ResponderSolicitud],
  templateUrl: './tutor-solicitudes-page.html',
})
export class TutorSolicitudesPage implements OnInit, OnDestroy {

  private solicitudesService = inject(SolicitudesService);
  private route = inject(ActivatedRoute);

  cargando = signal(true);
  errorCarga = signal(false);
  solicitudes = signal<Solicitud[]>([]);

  filtro = signal<Filtro>('Todas');
  capitulo = signal('');
  orden = signal<'antiguas' | 'recientes'>('antiguas');
  buscar = signal('');

  foto = signal<{ src: string; titulo: string } | null>(null);
  responder = signal<Solicitud | null>(null);

  readonly filtros: { valor: Filtro; texto: string; icono: NombreIcono }[] = [
    { valor: 'Todas', texto: 'Todas', icono: 'lista' },
    { valor: 'Pendiente', texto: 'Pendientes', icono: 'reloj' },
    { valor: 'Respondida', texto: 'Respondidas', icono: 'check' },
  ];
  readonly capitulos = [...CAPITULOS.filter(c => c.disponible), { id: CAPITULO_NO_SEGURO, titulo: 'No indicado' }];
  readonly nombreCapitulo = nombreCapitulo;
  readonly codigo = codigoSolicitud;
  readonly aFecha = aFecha;
  readonly tiempoDesde = tiempoDesde;

  visibles = computed(() => {
    const q = this.buscar().trim().toLowerCase();
    const signo = this.orden() === 'antiguas' ? 1 : -1;
    return this.solicitudes()
      .filter(s => this.filtro() === 'Todas' || s.estado === this.filtro())
      .filter(s => !this.capitulo() || s.capitulo === this.capitulo())
      .filter(s => !q || `${s.nombre_estudiante} ${s.correo_estudiante} ${s.descripcion} ${codigoSolicitud(s)}`.toLowerCase().includes(q))
      // Pendientes arriba; dentro de cada grupo, por fecha de envío
      .sort((a, b) => (a.estado === b.estado ? 0 : a.estado === 'Pendiente' ? -1 : 1)
        || signo * ((aFecha(a.fecha_creacion)?.getTime() ?? 0) - (aFecha(b.fecha_creacion)?.getTime() ?? 0)));
  });

  cuenta(f: Filtro) {
    return f === 'Todas' ? this.solicitudes().length : this.solicitudes().filter(s => s.estado === f).length;
  }

  esAntigua(s: Solicitud) {
    const f = aFecha(s.fecha_creacion);
    return s.estado === 'Pendiente' && !!f && Date.now() - f.getTime() >= 2 * 864e5;
  }

  private dejarDeEscuchar?: () => void;

  constructor() {
    // «?estado=Pendiente» (campana, tarjetas del panel) cambia la pestaña aunque ya estés en esta página
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      const estado = params.get('estado');
      this.filtro.set(estado === 'Pendiente' || estado === 'Respondida' ? estado : 'Todas');
    });
  }

  ngOnInit() {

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
}
