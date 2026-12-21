import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Home } from './home-page';
import { authFalso, notificacionesFalsas } from '../../../../testing/fakes';
import { SolicitudesService } from '../../../../core/services/solicitudes/solicitudes.service';

describe('HomePage', () => {
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideRouter([]),
        authFalso(),
        notificacionesFalsas(),
        { provide: SolicitudesService, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
  });

  it('muestra los cuatro capítulos y el número de subtemas', () => {
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    for (const titulo of ['Ecuaciones Lineales', 'Álgebra de Matrices', 'Determinantes', 'Espacios Vectoriales']) {
      expect(texto).toContain(titulo);
    }
    expect(texto).toContain('9 subtemas');
    expect(texto).toContain('Próximamente');
  });

  it('al visitante le ofrece iniciar sesión para sugerir un ejercicio', () => {
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('¿Un ejercicio no te sale?');
  });
});
