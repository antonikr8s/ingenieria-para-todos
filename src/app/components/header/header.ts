import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Auth } from '../../core/services/auth/auth';
import { NotificacionesService } from '../../core/services/notificaciones/notificaciones.service';
import { MenuLateralService } from '../../core/services/ui/menu-lateral.service';
import { Icono } from '../../shared/components/icono/icono';

@Component({
  selector: 'app-header',
  imports: [RouterLink, Icono],
  templateUrl: './header.html',
  // El host queda fijo arriba al hacer scroll.
  host: { class: 'block sticky top-0 z-40' },
})
export class Header {
  auth = inject(Auth);
  menu = inject(MenuLateralService);
  private notificaciones = inject(NotificacionesService);

  /** false en login, registro y verificación: ahí no hay menú lateral ni botón ☰ */
  conMenu = input(true);

  /** Estudiante: respuestas nuevas. Tutor: solicitudes pendientes. */
  avisos = computed(() => this.auth.isAdmin()
    ? this.notificaciones.pendientesAdmin()
    : this.notificaciones.respondidasNoVistas());

  nombre = computed(() => {
    const u = this.auth.currentUser();
    return u?.displayName?.trim() || u?.email?.split('@')[0] || '';
  });

  iniciales = computed(() => {
    const partes = this.nombre().split(/\s+/).filter(Boolean);
    return ((partes[0]?.[0] ?? '') + (partes[1]?.[0] ?? '')).toUpperCase() || 'IPT';
  });

  salir() {
    this.menu.cerrar();
    void this.auth.logout();
  }
}
