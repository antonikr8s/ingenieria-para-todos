import { Component, computed, effect, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { CAPITULOS } from '../../../../core/data/capitulos';
import { CANAL_YOUTUBE, MATERIALES } from '../../../../core/data/materiales';
import { Auth } from '../../../../core/services/auth/auth';
import { NotificacionesService } from '../../../../core/services/notificaciones/notificaciones.service';
import { Solicitud, SolicitudesService } from '../../../../core/services/solicitudes/solicitudes.service';
import { Banner } from '../../../../shared/components/banner/banner';
import { Icono } from '../../../../shared/components/icono/icono';
import { Ilustracion, NombreIlustracion } from '../../../../shared/components/ilustracion/ilustracion';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, DatePipe, Banner, Icono, Ilustracion],
  templateUrl: './home-page.html',
})
export class Home {
  auth = inject(Auth);
  notificaciones = inject(NotificacionesService);
  private solicitudesService = inject(SolicitudesService);

  readonly capitulos = CAPITULOS.map(c => ({ ...c, dibujo: ('c' + c.id) as NombreIlustracion }));
  readonly materiales = MATERIALES;
  readonly canalYoutube = CANAL_YOUTUBE;

  esEstudiante = computed(() => this.auth.isLoggedIn() && !this.auth.isAdmin());
  nombre = computed(() => this.auth.currentUser()?.displayName?.trim().split(/\s+/)[0] ?? '');

  /** «Mi actividad» del estudiante (null mientras carga) */
  misSolicitudes = signal<Solicitud[] | null>(null);
  disponibleDesde = signal<Date | null>(null);
  respondidas = computed(() => this.misSolicitudes()?.filter(s => s.estado === 'Respondida').length ?? 0);

  verMateriales = signal(false);

  constructor() {
    effect(() => {
      const uid = this.esEstudiante() ? this.auth.currentUser()?.uid : null;
      if (uid) void this.cargarActividad(uid);
    });
  }

  private async cargarActividad(uid: string) {
    try {
      const [lista, disponibilidad] = await Promise.all([
        this.solicitudesService.obtenerMisSolicitudes(uid),
        this.solicitudesService.verificarDisponibilidad(uid),
      ]);
      this.misSolicitudes.set(lista);
      this.disponibleDesde.set(disponibilidad.puede ? null : disponibilidad.fechaDisponible ?? null);
    } catch (error) {
      console.error('No se pudo cargar tu actividad:', error);
      this.misSolicitudes.set([]);
    }
  }
}
