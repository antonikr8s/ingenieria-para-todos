import { Component, computed, input } from '@angular/core';

export type NombreIlustracion = 'inicio' | 'c1' | 'c2' | 'c3' | 'c4' | 'sugerir' | 'mis';

/**
 * Dibujos de líneas de los banners y de las tarjetas de capítulo (prototipo v4).
 * Son provisionales: en el banner se reemplazarán por las imágenes de nanoBanana.
 * «banner» = trazos claros sobre azul; «tarjeta» = trazos azules sobre fondo claro.
 */
@Component({
  selector: 'app-ilustracion',
  host: { class: 'block h-full w-full', 'aria-hidden': 'true' },
  styles: [`
    svg { width: 100%; height: 100%; }
    .l { stroke: var(--l); fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .w { stroke: var(--w); fill: none; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
    .a { stroke: var(--a); fill: none; stroke-width: 3; stroke-linecap: round; }
    .fa { fill: var(--a); }
    .fw { fill: var(--w); }
    .fs { fill: var(--s); }
    text { fill: var(--t); font-family: Cambria, Georgia, serif; font-style: italic; }
    /* En la tarjeta el dibujo se achica: el trazo no se adelgaza y se ocultan los textos */
    .tarjeta .l, .tarjeta .w, .tarjeta .a { vector-effect: non-scaling-stroke; }
    .tarjeta .w, .tarjeta .a { stroke-width: 2.2; }
    .tarjeta .l { stroke-width: 1.6; }
    .tarjeta text { display: none; }
  `],
  template: `
  <svg [attr.viewBox]="variante() === 'tarjeta' ? '20 5 320 180' : '0 0 340 190'" [style]="colores()" [class.tarjeta]="variante() === 'tarjeta'">
    @switch (nombre()) {
    @case ('inicio') {
      <g class="l" opacity=".3"><path d="M100 15v160M140 15v160M180 15v160M220 15v160M260 15v160M300 15v160M40 35h280M40 75h280M40 115h280"/></g>
      <path class="l" d="M60 175V15M40 155h280"/>
      <path class="w" d="M60 155 180 115M60 155 120 55"/>
      <path class="l" stroke-dasharray="6 6" d="M180 115 240 15M120 55 240 15"/>
      <path class="a" d="M60 155 240 15"/>
      <circle cx="240" cy="15" r="5" class="fa"/><circle cx="180" cy="115" r="4" class="fw"/><circle cx="120" cy="55" r="4" class="fw"/>
      <text x="186" y="133" font-size="15">u</text><text x="98" y="52" font-size="15">v</text><text x="250" y="33" font-size="16">u + v</text>
    }
    @case ('c1') {
      <path class="l" d="M40 170V20M30 160h280"/>
      <path class="w" d="M50 40 300 150M60 170 290 30"/>
      <path class="l" d="M40 100h270"/>
      <circle cx="183" cy="98" r="7" class="fa"/>
      <text x="200" y="86" font-size="16">(x₁, x₂)</text>
    }
    @case ('c2') {
      <g class="l"><path d="M24 40h-6v110h6M100 40h6v110h-6M144 40h-6v110h6M220 40h6v110h-6M262 60h-6v70h6M330 60h6v70h-6"/></g>
      <rect x="22" y="78" width="80" height="30" rx="6" class="a" stroke-width="2" fill="none"/>
      <rect x="166" y="44" width="30" height="102" rx="6" class="a" stroke-width="2" fill="none"/>
      @for (r of tres; track r) { @for (c of tres; track c) {
        <circle [attr.cx]="38 + c * 25" [attr.cy]="62 + r * 32" r="5" class="fs"/>
        <circle [attr.cx]="156 + c * 25" [attr.cy]="62 + r * 32" r="5" class="fs"/>
      } }
      <circle cx="282" cy="80" r="5" class="fs"/><circle cx="310" cy="80" r="5" class="fs"/>
      <circle cx="282" cy="112" r="5" class="fs"/><circle cx="310" cy="112" r="5" class="fa"/>
      <text x="116" y="104" font-size="26">·</text><text x="234" y="102" font-size="22">=</text>
    }
    @case ('c3') {
      <path class="l" d="M80 150h120l50-45H130ZM80 150V70M200 150V70M250 105V25M130 105V25"/>
      <path class="w" d="M80 70h120l50-45H130Z"/>
      <path class="a" d="M80 150h120M80 150l50-45M80 150V70"/>
      <text x="256" y="80" font-size="16">V = |det A|</text>
    }
    @case ('c4') {
      <path class="l" d="M170 120V15M170 120l130 40M170 120 40 165"/>
      <path class="l" d="M60 100 210 60l90 50-150 40Z" opacity=".8"/>
      <path class="w" d="M170 120l70-15M170 120l-40-25"/>
      <circle cx="240" cy="105" r="4" class="fa"/><circle cx="130" cy="95" r="4" class="fa"/>
      <text x="246" y="100" font-size="15">b₁</text><text x="108" y="88" font-size="15">b₂</text>
    }
    @case ('sugerir') {
      <rect x="70" y="20" width="130" height="160" rx="18" class="w"/>
      <rect x="82" y="38" width="106" height="120" rx="6" fill="rgba(255,255,255,.08)" stroke="#93c5fd" stroke-width="2"/>
      <path d="M94 58h80M94 76h60M94 94h72M94 112h50" stroke="#dbeafe" stroke-width="3" stroke-linecap="round"/>
      <circle cx="135" cy="168" r="5" fill="#93c5fd"/>
      <path d="M222 90h60" stroke="#93c5fd" stroke-width="2" stroke-dasharray="6 6"/>
      <path class="l" d="m272 80 12 10-12 10"/>
      <circle cx="300" cy="90" r="22" fill="rgba(22,163,74,.25)" stroke="#4ade80" stroke-width="2.5"/>
      <path d="m290 90 7 7 13-14" stroke="#4ade80" stroke-width="3" fill="none" stroke-linecap="round"/>
    }
    @case ('mis') {
      <rect x="30" y="25" width="190" height="62" rx="12" fill="rgba(255,255,255,.08)" stroke="#93c5fd" stroke-width="2"/>
      <path d="M48 48h120M48 66h80" stroke="#dbeafe" stroke-width="3" stroke-linecap="round"/>
      <rect x="186" y="38" width="22" height="22" rx="5" fill="rgba(234,88,12,.3)" stroke="#fb923c"/>
      <rect x="110" y="105" width="200" height="66" rx="12" fill="rgba(22,163,74,.18)" stroke="#4ade80" stroke-width="2"/>
      <path d="M128 128h110M128 148h70" stroke="#dcfce7" stroke-width="3" stroke-linecap="round"/>
      <circle cx="282" cy="138" r="14" fill="#16a34a"/>
      <path d="m275 138 5 5 9-10" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    }
    }
  </svg>`,
})
export class Ilustracion {
  nombre = input.required<NombreIlustracion>();
  variante = input<'banner' | 'tarjeta'>('banner');
  readonly tres = [0, 1, 2];

  colores = computed(() => this.variante() === 'banner'
    ? '--l:#93c5fd;--w:#ffffff;--a:#fbbf24;--s:#dbeafe;--t:#dbeafe'
    : '--l:#60a5fa;--w:#1d4ed8;--a:#2563eb;--s:#3b82f6;--t:#1e3a8a');
}
