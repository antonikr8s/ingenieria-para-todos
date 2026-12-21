import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '../../core/services/auth/auth';
import { NotificacionesService } from '../../core/services/notificaciones/notificaciones.service';
import { MenuLateralService } from '../../core/services/ui/menu-lateral.service';
import { CAPITULOS } from '../../core/data/capitulos';
import { Icono } from '../../shared/components/icono/icono';

/** Menú lateral (prototipo v4) con el elemento activo en azul. */
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, Icono],
  templateUrl: './sidebar.html',
  host: { class: 'contents' },
})
export class Sidebar {
  auth = inject(Auth);
  menu = inject(MenuLateralService);
  notificaciones = inject(NotificacionesService);
  readonly capitulos = CAPITULOS;
}
