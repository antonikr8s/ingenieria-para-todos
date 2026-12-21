import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CAPITULOS } from '../../../../core/data/capitulos';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  templateUrl: './home-page.html',
})
export class Home {
  // Nombres y descripciones vienen de core/data/capitulos.ts (un solo lugar).
  capitulos = CAPITULOS.map((capitulo, i) => ({
    ...capitulo,
    color: i % 2 === 0 ? 'border-blue-900' : 'border-stone-400',
  }));
}
