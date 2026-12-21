import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Home } from './home-page';

describe('HomePage', () => {
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
  });

  it('muestra los cuatro capítulos', () => {
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    for (const titulo of ['Ecuaciones Lineales', 'Álgebra de Matrices', 'Determinantes', 'Espacios Vectoriales']) {
      expect(texto).toContain(titulo);
    }
  });
});
