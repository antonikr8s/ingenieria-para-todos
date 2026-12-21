import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Auth } from '../../../core/services/auth/auth';
import { SolicitudesService, Solicitud } from '../../../core/services/solicitudes/solicitudes.service';
import { HojaSolicitud } from '../../../shared/components/solicitud/hoja-solicitud';

/** «Ver todo» en una pestaña nueva: la hoja de la solicitud, lista para imprimir o guardar en PDF. */
@Component({
  selector: 'app-ver-solicitud-page',
  imports: [RouterLink, HojaSolicitud],
  template: `
  @if (solicitud(); as s) {
  <app-hoja-solicitud [solicitud]="s" (cerrar)="cerrar()" />
  } @else {
  <div class="grid min-h-[60dvh] place-items-center px-4 text-center">
    @if (cargando()) {
    <span class="loading loading-spinner loading-lg text-blue-600"></span>
    } @else {
    <div>
      <p class="mb-4 text-stone-700">No se encontró la solicitud o no tienes acceso a ella</p>
      <a [routerLink]="volver()" class="btn-suave px-4 py-2">Volver</a>
    </div>
    }
  </div>
  }`,
})
export class VerSolicitudPage implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(Auth);
  private solicitudesService = inject(SolicitudesService);

  cargando = signal(true);
  solicitud = signal<Solicitud | null>(null);

  volver() {
    return this.auth.isAdmin() ? '/panel/solicitudes' : '/mis-solicitudes';
  }

  async ngOnInit() {
    try {
      this.solicitud.set(await this.solicitudesService.obtenerSolicitud(this.route.snapshot.paramMap.get('id') ?? ''));
    } catch (e) {
      console.error('No se pudo abrir la solicitud:', e);
    }
    this.cargando.set(false);
  }

  /** La pestaña se abrió desde «Ver todo»: se cierra; si el navegador no lo permite, vuelve a la lista */
  cerrar() {
    window.close();
    setTimeout(() => void this.router.navigateByUrl(this.volver()), 150);
  }
}
