import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Auth } from '../../../core/services/auth/auth';
import { SolicitudesService, Solicitud } from '../../../core/services/solicitudes/solicitudes.service';
import { nombreCapitulo } from '../../../core/data/capitulos';
import { Banner } from '../../../shared/components/banner/banner';
import { Icono } from '../../../shared/components/icono/icono';
import { Ilustracion } from '../../../shared/components/ilustracion/ilustracion';
import { VisorFoto } from '../../../shared/components/solicitud/visor-foto';
import { HojaSolicitud } from '../../../shared/components/solicitud/hoja-solicitud';
import { aFecha, codigoSolicitud, ENLACE_VALIDO } from '../../../shared/components/solicitud/solicitud-util';

type Filtro = 'Todas' | 'Pendiente' | 'Respondida';

@Component({
  selector: 'app-mis-solicitudes-page',
  standalone: true,
  imports: [DatePipe, RouterLink, Banner, Icono, Ilustracion, VisorFoto, HojaSolicitud],
  templateUrl: './mis-solicitudes-page.html',
})
export class MisSolicitudesPage implements OnInit {

  private authService = inject(Auth);
  private solicitudesService = inject(SolicitudesService);

  cargando = signal(true);
  error = signal(false);
  solicitudes = signal<Solicitud[]>([]);
  filtro = signal<Filtro>('Todas');
  /** Respondidas que el estudiante aún no había visto al entrar: llevan la etiqueta «Nuevo» */
  nuevas = signal<Set<string>>(new Set());

  /** Foto abierta en el visor */
  foto = signal<{ src: string; titulo: string } | null>(null);
  /** Solicitud abierta en la hoja «Ver todo» */
  hoja = signal<Solicitud | null>(null);

  readonly filtros: Filtro[] = ['Todas', 'Pendiente', 'Respondida'];
  readonly nombreCapitulo = nombreCapitulo;
  readonly codigo = codigoSolicitud;
  readonly aFecha = aFecha;

  visibles = computed(() => this.filtro() === 'Todas'
    ? this.solicitudes()
    : this.solicitudes().filter(s => s.estado === this.filtro()));

  cuenta(filtro: Filtro) {
    return filtro === 'Todas' ? this.solicitudes().length : this.solicitudes().filter(s => s.estado === filtro).length;
  }

  video(s: Solicitud): string | null {
    return ENLACE_VALIDO.test(s.respuestaVideoUrl ?? '') ? s.respuestaVideoUrl! : null;
  }

  verFoto(src: string, titulo: string) {
    this.foto.set({ src, titulo });
  }

  async ngOnInit() {
    const user = this.authService.currentUser();

    if (user?.uid) {
      try {
        const misSolicitudes = await this.solicitudesService.obtenerMisSolicitudes(user.uid);
        this.solicitudes.set(misSolicitudes);

        // Marcar como vistas las que fueron respondidas y aún no se habían visto
        const noVistas = misSolicitudes.filter(s => s.estado === 'Respondida' && s.vistoPorEstudiante === false && s.id);
        this.nuevas.set(new Set(noVistas.map(s => s.id!)));
        await Promise.all(noVistas.map(s => this.solicitudesService.marcarComoVisto(s.id!)));
      } catch (error) {
        console.error('Error al cargar tus solicitudes:', error);
        this.error.set(true);
      }
    }

    this.cargando.set(false);
  }
}
