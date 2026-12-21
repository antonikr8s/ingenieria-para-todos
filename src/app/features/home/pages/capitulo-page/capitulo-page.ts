import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

import { CapitulosService, Capitulo } from '../../../../core/services/capitulos/capitulos.service';
import { MathRenderPipe } from '../../../../shared/pipes/math-render.pipe';

@Component({
  selector: 'app-capitulo-page',
  standalone: true,
  imports: [CommonModule, RouterLink, MathRenderPipe],
  templateUrl: './capitulo-page.html',
})
export class CapituloPage {
  private route = inject(ActivatedRoute);
  private capitulosService = inject(CapitulosService);

  // Leemos el parámetro 'id' de la URL
  capituloId = toSignal(
    this.route.paramMap.pipe(map(params => params.get('id') ?? '1')),
    { initialValue: '1' }
  );

  cargando = signal(true);
  error = signal(false);
  capitulo = signal<Capitulo | null>(null);

  /** Evita que una respuesta lenta de un capítulo anterior pise al actual */
  private ultimaCarga = 0;

  constructor() {
    // Angular reutiliza la página al pasar de /capitulo/1 a /capitulo/2:
    // por eso se recarga cada vez que cambia el id, no solo al iniciar.
    effect(() => {
      void this.cargarCapitulo(this.capituloId());
    });
  }

  async cargarCapitulo(id: string) {
    const carga = ++this.ultimaCarga;
    this.cargando.set(true);
    this.error.set(false);

    try {
      const data = await this.capitulosService.obtenerCapitulo(id);
      if (carga !== this.ultimaCarga) return;
      this.capitulo.set(data);
    } catch (error) {
      if (carga !== this.ultimaCarga) return;
      console.error('Error al cargar el capítulo:', error);
      this.capitulo.set(null);
      this.error.set(true);
    }

    this.cargando.set(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }

  // Navegación tipo "scroll to section" al hacer clic en la tabla de contenido
  irASubtema(numero: string) {
    const idElemento = 'subtema-' + numero.replace('.', '-');
    const elemento = document.getElementById(idElemento);

    if (elemento) {
      elemento.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
