import { Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';

import { Header } from './components/header/header';
import { Footer } from './components/footer/footer';
import { Sidebar } from './components/sidebar/sidebar';

/** Páginas de acceso: se muestran sin menú lateral, como en el prototipo. */
const SIN_MENU = ['/login', '/registro', '/verificar-correo', '/auth/action', '/solicitud/'];

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, Sidebar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private router = inject(Router);

  conMenu = toSignal(
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map(() => !SIN_MENU.some(r => this.router.url.split('?')[0].startsWith(r))),
    ),
    { initialValue: true },
  );
}
