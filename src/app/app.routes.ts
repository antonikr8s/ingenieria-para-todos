import { Routes } from '@angular/router';
import { Home } from './features/home/pages/home-page/home-page';

import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { adminGuard } from './core/guards/admin.guard';

// El inicio se carga de inmediato; el resto de páginas se descarga al abrirlas
// (carga diferida), así el primer archivo de la página pesa menos.
export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'Ingeniería para Todos - Inicio'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/pages/login-page/login-page').then(m => m.LoginPage),
    canActivate: [guestGuard],
    title: 'Iniciar Sesión | Ingeniería para Todos'
  },
  {
    path: 'registro',
    loadComponent: () => import('./features/auth/pages/registro-page/registro-page').then(m => m.RegistroPage),
    canActivate: [guestGuard],
    title: 'Crear cuenta | Ingeniería para Todos'
  },
  {
    path: 'verificar-correo',
    loadComponent: () => import('./features/auth/pages/verificar-correo-page/verificar-correo-page').then(m => m.VerificarCorreoPage),
    title: 'Verificar correo | Ingeniería para Todos'
  },
  {
    path: 'auth/action',
    loadComponent: () => import('./features/auth/pages/auth-action-page/auth-action-page').then(m => m.AuthActionPage),
    title: 'Cuenta | Ingeniería para Todos'
  },
  {
    path: 'sugerir-ejercicio',
    loadComponent: () => import('./features/solicitudes/pages/sugerir-ejercicio-page').then(m => m.SugerirEjercicioPage),
    canActivate: [authGuard],
    title: 'Sugerir Ejercicio | Ingeniería para Todos'
  },
  {
    path: 'solicitud/:id',
    loadComponent: () => import('./features/solicitudes/pages/ver-solicitud-page').then(m => m.VerSolicitudPage),
    canActivate: [authGuard],
    title: 'Solicitud | Ingeniería para Todos'
  },
  {
    path: 'mis-solicitudes',
    loadComponent: () => import('./features/solicitudes/pages/mis-solicitudes-page').then(m => m.MisSolicitudesPage),
    canActivate: [authGuard],
    title: 'Mis Solicitudes | Ingeniería para Todos'
  },
  {
    path: 'panel',
    loadComponent: () => import('./features/solicitudes/pages/panel-page').then(m => m.PanelPage),
    canActivate: [adminGuard],
    title: 'Panel del tutor | Ingeniería para Todos'
  },
  {
    path: 'panel/solicitudes',
    loadComponent: () => import('./features/solicitudes/pages/tutor-solicitudes-page').then(m => m.TutorSolicitudesPage),
    canActivate: [adminGuard],
    title: 'Solicitudes | Ingeniería para Todos'
  },
  {
    path: 'panel/contenido',
    loadComponent: () => import('./features/solicitudes/pages/contenido-page').then(m => m.ContenidoPage),
    canActivate: [adminGuard],
    title: 'Contenido del curso | Ingeniería para Todos'
  },
  {
    path: 'panel/contenido/:capitulo/:subtema',
    loadComponent: () => import('./features/solicitudes/pages/editar-subtema-page').then(m => m.EditarSubtemaPage),
    canActivate: [adminGuard],
    canDeactivate: [(pagina: { puedeSalir(): boolean }) => pagina.puedeSalir()],
    title: 'Editar contenido | Ingeniería para Todos'
  },
  {
    path: 'calculadora',
    loadComponent: () => import('./features/calculadora/pages/calculadora-page').then(m => m.CalculadoraPage),
    title: 'Calculadora de matrices | Ingeniería para Todos'
  },
  {
    path: 'calculadora/:id',
    loadComponent: () => import('./features/calculadora/pages/herramienta-page').then(m => m.HerramientaPage)
  },
  {
    path: 'capitulo/:id',
    loadComponent: () => import('./features/home/pages/capitulo-page/capitulo-page').then(m => m.CapituloPage),
    title: 'Capítulo de Estudio | Ingeniería para Todos'
  },
  {
    path: '**',
    redirectTo: ''
  }
];
