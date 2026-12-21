import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { MisSolicitudesPage } from './mis-solicitudes-page';
import { Auth } from '../../../core/services/auth/auth';
import { authFalso } from '../../../testing/fakes';
import { SolicitudesService } from '../../../core/services/solicitudes/solicitudes.service';

describe('MisSolicitudesPage', () => {
  it('muestra una tarjeta por solicitud, filtra por estado y marca como vistas las respuestas nuevas', async () => {
    const vistas: string[] = [];
    await TestBed.configureTestingModule({
      imports: [MisSolicitudesPage],
      providers: [
        provideRouter([]),
        authFalso(),
        {
          provide: SolicitudesService,
          useValue: {
            obtenerMisSolicitudes: async () => [
              { id: 'aaaaaa1', estado: 'Respondida', vistoPorEstudiante: false, capitulo: '1', descripcion: 'Ejercicio uno', imagen_url: 'x.jpg', respuesta: 'Resuelto', respuestaImagenUrl: 'y.jpg' },
              { id: 'bbbbbb2', estado: 'Pendiente', capitulo: '0', descripcion: 'Ejercicio dos', imagen_url: 'z.jpg' },
            ],
            marcarComoVisto: async (id: string) => { vistas.push(id); },
          },
        },
      ],
    }).compileComponents();

    (TestBed.inject(Auth) as any).currentUser.set({ uid: 'u1' });
    const fixture = TestBed.createComponent(MisSolicitudesPage);
    fixture.detectChanges();
    await new Promise(r => setTimeout(r));
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('article').length).toBe(2);
    expect(el.textContent).toContain('Nuevo');
    expect(el.textContent).toContain('Esperando respuesta del tutor');
    expect(vistas).toEqual(['aaaaaa1']);

    fixture.componentInstance.filtro.set('Pendiente');
    fixture.detectChanges();
    expect(el.querySelectorAll('article').length).toBe(1);
    expect(el.textContent).toContain('Ejercicio dos');
  });
});
