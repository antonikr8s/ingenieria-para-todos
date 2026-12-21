import { Injectable, signal } from '@angular/core';

/** Estado del menú lateral en celulares (en pantallas grandes siempre está visible). */
@Injectable({ providedIn: 'root' })
export class MenuLateralService {
  abierto = signal(false);
  alternar() { this.abierto.update(v => !v); }
  cerrar() { this.abierto.set(false); }
}
