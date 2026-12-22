import { Component, computed, effect, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { CAPITULOS } from '../../../../core/data/capitulos';
import { CANAL_YOUTUBE, MATERIALES, Material } from '../../../../core/data/materiales';
import { Auth } from '../../../../core/services/auth/auth';
import { NotificacionesService } from '../../../../core/services/notificaciones/notificaciones.service';
import { Solicitud, SolicitudesService } from '../../../../core/services/solicitudes/solicitudes.service';
import { CapitulosService } from '../../../../core/services/capitulos/capitulos.service';
import { Banner } from '../../../../shared/components/banner/banner';
import { Icono } from '../../../../shared/components/icono/icono';
import { Ilustracion } from '../../../../shared/components/ilustracion/ilustracion';
import { DibujoCapitulo } from '../../../../shared/components/ilustracion/dibujo-capitulo';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, DatePipe, Banner, Icono, Ilustracion, DibujoCapitulo],
  templateUrl: './home-page.html',
})
export class Home {
  auth = inject(Auth);
  notificaciones = inject(NotificacionesService);
  private solicitudesService = inject(SolicitudesService);
  private capitulosService = inject(CapitulosService);

  /** Subtemas que de verdad tiene cada capítulo en Firestore (id -> cantidad) */
  subtemas = signal<Record<string, number>>({});

  readonly capitulos = CAPITULOS;
  readonly disponibles = CAPITULOS.filter(c => c.disponible).length;
  /** PDF de ejercicios de cada subtema, leídos de Firestore */
  private ejercicios = signal<Material[]>([]);
  materiales = computed(() => [...MATERIALES, ...this.ejercicios()]);
  readonly canalYoutube = CANAL_YOUTUBE;

  esEstudiante = computed(() => this.auth.isLoggedIn() && !this.auth.isAdmin());
  nombre = computed(() => this.auth.currentUser()?.displayName?.trim().split(/\s+/)[0] ?? '');

  /** «Mi actividad» del estudiante (null mientras carga) */
  misSolicitudes = signal<Solicitud[] | null>(null);
  disponibleDesde = signal<Date | null>(null);
  respondidas = computed(() => this.misSolicitudes()?.filter(s => s.estado === 'Respondida').length ?? 0);

  verMateriales = signal(false);

  constructor() {
    void this.leerCapitulos();
    effect(() => {
      const uid = this.esEstudiante() ? this.auth.currentUser()?.uid : null;
      if (uid) void this.cargarActividad(uid);
    });
  }

  private async leerCapitulos() {
    const disponibles = CAPITULOS.filter(c => c.disponible);
    const datos = await Promise.all(disponibles.map(c =>
      this.capitulosService.obtenerCapitulo(c.id).catch(() => null)));
    const cuenta: Record<string, number> = {};
    datos.forEach((d, i) => { if (d?.subtemas?.length) cuenta[disponibles[i].id] = d.subtemas.length; });
    this.subtemas.set(cuenta);
    this.ejercicios.set(datos.flatMap(d => d?.subtemas ?? [])
      .filter(s => /^https?:\/\//.test(s.pdfUrl ?? ''))
      .map(s => ({ tipo: 'ejercicios', alcance: s.numero, titulo: `Ejercicios propuestos ${s.numero}`, url: s.pdfUrl })));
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
