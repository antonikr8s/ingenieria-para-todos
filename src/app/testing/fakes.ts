import { computed, signal } from '@angular/core';
import { Auth } from '../core/services/auth/auth';
import { NotificacionesService } from '../core/services/notificaciones/notificaciones.service';

/** Auth falso para las pruebas: sin Firebase ni red. */
export function authFalso() {
  const currentUser = signal<any>(null);
  return {
    provide: Auth,
    useValue: {
      currentUser,
      isLoggedIn: computed(() => !!currentUser()),
      isAdmin: signal(false),
      envioVerificacion: signal('nada'),
      logout: async () => {},
      setRememberMe: async () => {},
      loginWithEmail: async () => ({}),
      loginWithGoogle: async () => ({}),
      loginWithMicrosoft: async () => ({}),
      resetPassword: async () => {},
    },
  };
}

export function notificacionesFalsas() {
  return {
    provide: NotificacionesService,
    useValue: { pendientesAdmin: signal(0), respondidasNoVistas: signal(0) },
  };
}
