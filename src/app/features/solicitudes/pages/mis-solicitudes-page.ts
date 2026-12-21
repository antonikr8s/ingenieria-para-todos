import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Auth } from '../../../core/services/auth/auth';
import { SolicitudesService, Solicitud } from '../../../core/services/solicitudes/solicitudes.service';
import { nombreCapitulo } from '../../../core/data/capitulos';

@Component({
  selector: 'app-mis-solicitudes-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './mis-solicitudes-page.html',
})
export class MisSolicitudesPage implements OnInit {

  private authService = inject(Auth);
  private solicitudesService = inject(SolicitudesService);

  cargando = signal(true);
  solicitudes = signal<Solicitud[]>([]);

  readonly nombreCapitulo = nombreCapitulo;

  async ngOnInit() {
    const user = this.authService.currentUser();

    if (user?.uid) {
      try {
        const misSolicitudes = await this.solicitudesService.obtenerMisSolicitudes(user.uid);
        this.solicitudes.set(misSolicitudes);

        // Marcar como vistas las que fueron respondidas y aún no se habían visto
        const noVistas = misSolicitudes.filter(s => s.estado === 'Respondida' && s.vistoPorEstudiante === false);
        await Promise.all(noVistas.filter(s => s.id).map(s => this.solicitudesService.marcarComoVisto(s.id!)));
      } catch (error) {
        console.error('Error al cargar tus solicitudes:', error);
      }
    }

    this.cargando.set(false);
  }
}