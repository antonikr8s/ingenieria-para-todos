import { Component, computed, input } from '@angular/core';

/** Trazos de los iconos (estilo de línea, 24×24). Solo <path>, para usarlos con [attr.d]. */
const ICONOS = {
  inicio: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  lapiz: 'M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z',
  documento: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8',
  personas: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  bandeja: 'M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
  capas: 'm12 2 10 5-10 5L2 7zM2 17l10 5 10-5M2 12l10 5 10-5',
  campana: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0',
  salir: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  menu: 'M4 6h16M4 12h16M4 18h16',
  cerrar: 'M18 6 6 18M6 6l12 12',
  persona: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0',
  personaMas: 'M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M3 21a7 7 0 0 1 11-5.7M19 14v6M16 17h6',
  flecha: 'M5 12h14M12 5l7 7-7 7',
  carpeta: 'M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z',
  video: 'm22 8-6 4 6 4V8ZM4 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2',
  ayuda: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01',
  reloj: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 6v6l4 2',
  check: 'M20 6 9 17l-5-5',
  externo: 'M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6',
  lista: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  abajo: 'm6 9 6 6 6-6',
  libro: 'M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20',
  play: 'M6 3 20 12 6 21Z',
  atras: 'M19 12H5M12 19l-7-7 7-7',
  subir: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
  enviar: 'm22 2-7 20-4-9-9-4ZM22 2 11 13',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 16v-4M12 8h.01',
  acercar: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.35-4.35M11 8v6M8 11h6',
  expandir: 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',
  imprimir: 'M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z',
  ojo: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  alerta: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0M12 9v4M12 17h.01',
  mas: 'M12 5v14M5 12h14',
  grafico: 'M3 3v18h18M7 15l4-4 3 3 5-6',
  buscar: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.35-4.35',
  calculadora: 'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2M8 6h8v3H8zM8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01',
  // Iconos de los subtemas (prototipo v4)
  sistema: 'M3 18 21 6M3 8l18 10M12 10.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 1 0 0-3.2',
  matriz: 'M7 4H4v16h3M17 4h3v16h-3M9 9h.01M12 9h.01M15 9h.01M9 15h.01M12 15h.01M15 15h.01',
  filas: 'M7 4H4v16h3M17 4h3v16h-3M9 8h6M9 12h6M9 16h2',
  vector: 'M4 20 18 6M11 6h7v7',
  vectores: 'M4 20 19 15M4 20 9 5m6 7 4 3-3 4M6 6l3-1 1 3',
  axb: 'M3 8h6M3 12h6M3 16h6M12 12h3M18 7v10',
  solucion: 'M3 17c4-1 6-6 9-6s5 4 9 3M12 9a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
  red: 'M5 4a2 2 0 1 0 0 4 2 2 0 1 0 0-4M19 4a2 2 0 1 0 0 4 2 2 0 1 0 0-4M12 16a2 2 0 1 0 0 4 2 2 0 1 0 0-4M7 6h10M6 8l5 8M18 8l-5 8',
  transformacion: 'M4 8h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1M12 11.5h5m-2-2.5 2.5 2.5L15 14m4 1 3-7',
  inversa: 'M7 4H4v16h3M17 4h3v16h-3M14 8h3M15.5 8V6M9 14l4 4M13 14l-4 4',
  bloques: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1M4 11h16M11 4v16',
  lu: 'M4 4v16h16Z',
  determinante: 'M6 4v16M18 4v16M9 9h6M9 15h6',
  volumen: 'M4 9l5-4h11v11l-5 4H4zM4 9h11v11M15 9l5-4',
} as const;

export type NombreIcono = keyof typeof ICONOS;

@Component({
  selector: 'app-icono',
  host: { class: 'inline-flex shrink-0', 'aria-hidden': 'true' },
  template: `<svg [attr.width]="tam()" [attr.height]="tam()" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="trazo()" /></svg>`,
})
export class Icono {
  nombre = input.required<NombreIcono>();
  tam = input(20);
  trazo = computed(() => ICONOS[this.nombre()]);
}
