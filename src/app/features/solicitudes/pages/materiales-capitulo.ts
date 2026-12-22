import { Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';

import { CapitulosService, MaterialesCapitulo } from '../../../core/services/capitulos/capitulos.service';
import { revisarPdf } from '../../../core/data/materiales';
import { Icono } from '../../../shared/components/icono/icono';

/** Tutor: diapositivas y solucionario de un capítulo. Vacío = no se muestra a los estudiantes. */
@Component({
  selector: 'app-materiales-capitulo',
  imports: [Icono],
  template: `
    <form class="grid items-start gap-4 border-b border-stone-200 px-5 py-4 lg:grid-cols-[1fr_1fr_auto]" (submit)="$event.preventDefault(); guardar()">
      @for (c of campos(); track c.clave) {
      <div class="min-w-0">
        <label [for]="c.clave + '-' + capitulo()" class="etiqueta-campo !mb-2 !flex items-center gap-2"><span class="grid h-7 w-7 place-items-center rounded-lg" [class]="c.color"><app-icono nombre="documento" [tam]="15" /></span> {{ c.nombre }}</label>
        <input type="url" class="campo" [id]="c.clave + '-' + capitulo()" placeholder="https://drive.google.com/file/d/…" [value]="c.valor"
          (input)="editar(c.clave, $any($event.target).value)" [attr.aria-describedby]="c.clave + '-estado-' + capitulo()" [attr.aria-invalid]="c.estado.tipo === 'error'">
        <p [id]="c.clave + '-estado-' + capitulo()" class="mt-1.5 text-[13px]" [class]="'estado-' + c.estado.tipo">{{ c.estado.texto }}</p>
      </div>
      }
      <div class="lg:pt-9">
        <button type="submit" [disabled]="guardando() || hayErrores() || !hayCambios()"
          class="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-blue-600/70 bg-[#0b1d47] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#16307a] disabled:cursor-not-allowed disabled:opacity-50">
          @if (guardando()) { <span class="loading loading-spinner loading-xs"></span> Guardando } @else { <app-icono nombre="check" [tam]="16" /> Guardar }
        </button>
      </div>
      <p class="text-sm font-medium empty:hidden lg:col-span-3" aria-live="polite" [class]="error() ? 'text-red-700' : 'text-green-700'">{{ error() || (guardado() ? 'Guardado, ya se ve en la página' : '') }}</p>
    </form>
  `,
})
export class MaterialesCapituloForm {
  private capitulosService = inject(CapitulosService);

  capitulo = input.required<string>();
  materiales = input.required<MaterialesCapitulo>();
  cambio = output<MaterialesCapitulo>();

  private valores = linkedSignal(() => this.materiales());
  guardando = signal(false);
  guardado = signal(false);
  error = signal('');

  campos = computed(() => ([
    { clave: 'diapositivasUrl', nombre: 'Diapositivas (PDF)', boton: 'Diapositivas', color: 'bg-blue-100 text-blue-700' },
    { clave: 'solucionarioUrl', nombre: 'Solucionario (PDF)', boton: 'Solucionario', color: 'bg-violet-100 text-violet-700' },
  ] as const).map(c => ({ ...c, valor: this.valores()[c.clave], estado: revisarPdf(this.valores()[c.clave], c.boton) })));
  hayErrores = computed(() => this.campos().some(c => c.estado.tipo === 'error'));
  hayCambios = computed(() => this.campos().some(c => c.valor.trim() !== this.materiales()[c.clave]));

  editar(clave: keyof MaterialesCapitulo, valor: string) {
    this.valores.update(v => ({ ...v, [clave]: valor }));
    this.guardado.set(false);
  }

  async guardar() {
    if (this.guardando() || this.hayErrores() || !this.hayCambios()) return;
    this.guardando.set(true);
    this.error.set('');
    const v = this.valores();
    const nuevos = { diapositivasUrl: v.diapositivasUrl.trim(), solucionarioUrl: v.solucionarioUrl.trim() };
    try {
      await this.capitulosService.guardarMateriales(this.capitulo(), nuevos);
      this.cambio.emit(nuevos);
      this.guardado.set(true);
    } catch (e) {
      console.error('Error al guardar los materiales:', e);
      this.error.set('No se pudo guardar. Revisa tu conexión e inténtalo de nuevo');
    }
    this.guardando.set(false);
  }
}
