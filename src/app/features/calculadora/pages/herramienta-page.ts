import { Component, ElementRef, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { CAPITULOS } from '../../../core/data/capitulos';
import { HERRAMIENTAS } from '../../../core/data/herramientas';
import { Banner } from '../../../shared/components/banner/banner';
import { Icono } from '../../../shared/components/icono/icono';
import { Ilustracion, NombreIlustracion } from '../../../shared/components/ilustracion/ilustracion';
import { CambioCelda, EntradaMatriz } from '../componentes/entrada-matriz';
import { TextoMath } from '../componentes/texto-math';
import { Fraccion } from '../motor/fraccion';
import { MOTOR } from '../motor/indice';
import { Matriz, agruparPasos } from '../motor/matriz';
import { Ejemplo, Opciones, Resultado, Tamano, Tamanos } from '../motor/tipos';

/** Página de una herramienta: escribir la matriz, resolver y ver la respuesta con su paso a paso. */
@Component({
  selector: 'app-herramienta-page',
  imports: [RouterLink, Banner, Icono, Ilustracion, EntradaMatriz, TextoMath],
  templateUrl: './herramienta-page.html',
})
export class HerramientaPage {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private title = inject(Title);
  private zonaResultado = viewChild<ElementRef<HTMLElement>>('zonaResultado');

  id = toSignal(this.route.paramMap.pipe(map(p => p.get('id') ?? '')), { initialValue: '' });
  info = computed(() => HERRAMIENTAS.find(h => h.id === this.id()));
  motor = computed(() => MOTOR[this.id()]);
  ilustracion = computed(() => ('c' + (this.info()?.capitulo ?? '2')) as NombreIlustracion);
  hermanas = computed(() => HERRAMIENTAS.filter(h => h.capitulo === this.info()?.capitulo));
  readonly grupos = CAPITULOS.map(c => ({ ...c, herramientas: HERRAMIENTAS.filter(h => h.capitulo === c.id) }));

  private opcionesElegidas = signal<Opciones>({});
  private tamanosElegidos = signal<Tamanos>({});
  valores = signal<Partial<Record<string, string[][]>>>({});
  errores = signal<Set<string>>(new Set());
  mensaje = signal('');
  resultado = signal<Resultado | null>(null);
  /** true: una tarjeta por operación de fila. false: una por columna */
  detallado = signal(true);

  // Las opciones pueden depender del tamaño y al revés: siempre se usan valores válidos
  listaTamanos = computed<Tamano[]>(() => this.motor()?.tamanos(this.validar(this.tamanosElegidos())) ?? []);
  tamanos = computed<Tamanos>(() => Object.fromEntries(this.listaTamanos().map(t =>
    [t.clave, Math.min(t.max, Math.max(t.min, this.tamanosElegidos()[t.clave] ?? t.inicial))])));
  listaOpciones = computed(() => this.motor()?.opciones?.(this.tamanos()) ?? []);
  opciones = computed(() => this.validar(this.tamanos()));
  entradas = computed(() => this.motor()?.entradas(this.tamanos(), this.opciones()) ?? []);
  ayuda = computed(() => this.motor()?.ayuda(this.opciones()) ?? '');

  sePuedeResumir = computed(() => {
    const p = this.resultado()?.pasos ?? [];
    return agruparPasos(p).length < p.length;
  });
  pasos = computed(() => {
    const p = this.resultado()?.pasos ?? [];
    return this.detallado() ? p : agruparPasos(p);
  });

  constructor() {
    // Angular reutiliza la página al cambiar de herramienta: se empieza de cero
    effect(() => {
      const info = this.info();
      if (this.id() && !info) return void this.router.navigateByUrl('/calculadora');
      if (info) this.title.setTitle(`${info.titulo} | Ingeniería para Todos`);
      untracked(() => {
        this.opcionesElegidas.set({});
        this.tamanosElegidos.set({});
        this.limpiar();
      });
    });
  }

  private validar(t: Tamanos): Opciones {
    return Object.fromEntries((this.motor()?.opciones?.(t) ?? []).map(o => {
      const elegida = this.opcionesElegidas()[o.clave];
      return [o.clave, o.valores.some(v => v.valor === elegida) ? elegida : o.valores[0].valor];
    }));
  }

  private olvidarResultado() {
    this.resultado.set(null);
    this.errores.set(new Set());
    this.mensaje.set('');
  }

  elegir(clave: string, valor: string) {
    this.opcionesElegidas.update(o => ({ ...o, [clave]: valor }));
    this.olvidarResultado();
  }

  cambiarTamano(t: Tamano, suma: number) {
    const n = Math.min(t.max, Math.max(t.min, this.tamanos()[t.clave] + suma));
    this.tamanosElegidos.update(x => ({ ...x, [t.clave]: n }));
    this.olvidarResultado();
  }

  escribir(clave: string, cambios: CambioCelda[]) {
    this.valores.update(todos => {
      const m = (todos[clave] ?? []).map(f => [...f]);
      for (const { fila, columna, valor } of cambios) (m[fila] ??= [])[columna] = valor;
      return { ...todos, [clave]: m };
    });
    this.olvidarResultado();
  }

  limpiar() {
    this.valores.set({});
    this.olvidarResultado();
  }

  cargarEjemplo(e: Ejemplo) {
    this.opcionesElegidas.set(e.opciones ?? {});
    this.tamanosElegidos.set(e.tamanos);
    this.valores.set(Object.fromEntries(Object.entries(e.valores).map(([k, m]) => [k, m.map(f => f.map(String))])));
    this.olvidarResultado();
  }

  resolver() {
    const motor = this.motor();
    if (!motor) return;
    this.olvidarResultado();

    const errores = new Set<string>();
    const datos: Record<string, Matriz> = {};
    let escritas = 0;
    for (const e of this.entradas()) {
      datos[e.clave] = Array.from({ length: e.filas }, (_, i) => Array.from({ length: e.columnas }, (_, j) => {
        const texto = this.valores()[e.clave]?.[i]?.[j] ?? '';
        if (texto.trim()) escritas++;
        const f = Fraccion.leer(texto);
        if (!f) errores.add(`${e.clave}:${i},${j}`);
        return f ?? Fraccion.CERO;
      }));
    }
    if (errores.size) {
      this.errores.set(errores);
      return this.mensaje.set('Revisa las casillas en rojo: usa enteros, decimales o fracciones como 7/4');
    }
    if (!escritas) return this.mensaje.set('Escribe los valores de la matriz o carga un ejemplo');

    this.resultado.set(motor.resolver(datos, this.opciones(), this.tamanos()));
    setTimeout(() => this.zonaResultado()?.nativeElement.scrollIntoView?.({ behavior: 'smooth', block: 'start' }));
  }

  irA(id: string) {
    void this.router.navigate(['/calculadora', id]);
  }

  imprimir() {
    window.print();
  }
}
