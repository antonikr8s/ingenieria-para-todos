import { Component, ElementRef, computed, inject, input, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { Auth } from '../../core/services/auth/auth';
import { NotificacionesService } from '../../core/services/notificaciones/notificaciones.service';
import { MenuLateralService } from '../../core/services/ui/menu-lateral.service';
import { Icono } from '../../shared/components/icono/icono';

@Component({
  selector: 'app-header',
  imports: [RouterLink, Icono],
  templateUrl: './header.html',
  // El host queda fijo arriba al hacer scroll.
  host: {
    class: 'block sticky top-0 z-40',
    '(document:click)': 'cerrarCuentaSiEsFuera($event)',
    '(document:keydown.escape)': 'cuentaAbierta.set(false)',
  },
})
export class Header {
  auth = inject(Auth);
  menu = inject(MenuLateralService);
  private notificaciones = inject(NotificacionesService);
  private router = inject(Router);

  /** Ruta actual, para no mostrar «Iniciar sesión» en el login ni «Crear cuenta» en el registro */
  private ruta = toSignal(
    this.router.events.pipe(filter(e => e instanceof NavigationEnd), map(() => this.router.url.split('?')[0])),
    { initialValue: this.router.url.split('?')[0] },
  );
  enLogin = computed(() => this.ruta() === '/login');
  enRegistro = computed(() => this.ruta() === '/registro');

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

  // ---------- Menú de la cuenta ----------
  private cuenta = viewChild<ElementRef<HTMLElement>>('cuenta');
  cuentaAbierta = signal(false);
  envio = signal<'nada' | 'enviando' | 'enviado'>('nada');
  errorEnvio = signal('');

  /** «Google» o «Microsoft» si la cuenta no tiene contraseña propia de IPT; vacío si la tiene */
  proveedor = computed(() => {
    const ids = this.auth.currentUser()?.providerData.map(p => p.providerId) ?? [];
    if (ids.includes('password')) return '';
    return ids.includes('google.com') ? 'Google' : ids.includes('microsoft.com') ? 'Microsoft' : '';
  });

  alternarCuenta() {
    this.cuentaAbierta.update(v => !v);
    if (this.envio() === 'enviado') this.envio.set('nada');
    this.errorEnvio.set('');
  }

  cerrarCuentaSiEsFuera(e: Event) {
    if (!this.cuenta()?.nativeElement.contains(e.target as Node)) this.cuentaAbierta.set(false);
  }

  /** Envía el mismo enlace que «¿Olvidaste tu contraseña?», al correo de la sesión */
  async cambiarContrasena() {
    const correo = this.auth.currentUser()?.email;
    if (!correo || this.envio() === 'enviando') return;
    this.envio.set('enviando');
    this.errorEnvio.set('');
    try {
      await this.auth.resetPassword(correo);
      this.envio.set('enviado');
    } catch (e: any) {
      console.error('No se pudo enviar el enlace para cambiar la contraseña:', e);
      this.envio.set('nada');
      this.errorEnvio.set(e?.code === 'auth/too-many-requests'
        ? 'Espera un minuto antes de pedir otro correo'
        : 'No se pudo enviar el enlace. Inténtalo de nuevo');
    }
  }

  salir() {
    this.cuentaAbierta.set(false);
    this.menu.cerrar();
    void this.auth.logout();
  }
}
