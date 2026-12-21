import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { SugerirEjercicioPage } from './sugerir-ejercicio-page';
import { Auth } from '../../../core/services/auth/auth';
import { authFalso } from '../../../testing/fakes';
import { SolicitudesService } from '../../../core/services/solicitudes/solicitudes.service';
import { CloudinaryService } from '../../../core/services/cloudinary/cloudinary.service';

async function crear(puede: boolean) {
  const guardadas: unknown[] = [];
  await TestBed.configureTestingModule({
    imports: [SugerirEjercicioPage],
    providers: [
      provideRouter([]),
      authFalso(),
      {
        provide: SolicitudesService,
        useValue: {
          verificarDisponibilidad: async () => ({ puede, diasRestantes: puede ? 0 : 5, fechaDisponible: puede ? undefined : new Date(2027, 0, 3, 22, 46) }),
          crearSolicitud: async (datos: unknown) => { guardadas.push(datos); return { id: 'abc' }; },
        },
      },
      { provide: CloudinaryService, useValue: { subirImagen: async () => 'https://res.cloudinary.com/aanwag7p/image/upload/x.jpg' } },
    ],
  }).compileComponents();

  (TestBed.inject(Auth) as any).currentUser.set({ uid: 'u1', email: 'estudiante@ejemplo.com', displayName: 'Ana Pérez' });
  const fixture = TestBed.createComponent(SugerirEjercicioPage);
  fixture.detectChanges();
  await new Promise(r => setTimeout(r));
  fixture.detectChanges();
  return { fixture, guardadas, el: fixture.nativeElement as HTMLElement };
}

describe('SugerirEjercicioPage', () => {
  it('con el límite de 14 días muestra la fecha y bloquea el formulario', async () => {
    const { el } = await crear(false);
    expect(el.textContent).toContain('Tu próxima solicitud estará disponible el');
    expect(el.querySelector('fieldset')!.disabled).toBe(true);
  });

  it('sin foto no envía; con foto muestra la confirmación', async () => {
    const { fixture, guardadas, el } = await crear(true);
    const pagina = fixture.componentInstance;
    pagina.sugerenciaForm.patchValue({ descripcion: 'Sección 1.2, problema 7' });

    await pagina.enviarSugerencia();
    fixture.detectChanges();
    expect(guardadas.length).toBe(0);
    expect(el.textContent).toContain('Adjunta la foto del ejercicio');

    pagina.archivoSeleccionado = new File(['x'], 'ejercicio.jpg', { type: 'image/jpeg' });
    await pagina.enviarSugerencia();
    fixture.detectChanges();
    expect(guardadas.length).toBe(1);
    expect(el.textContent).toContain('¡Foto subida correctamente!');
    expect(el.textContent).toContain('Puedes enviar una nueva solicitud en 14 días');
    expect(el.textContent).toContain('Ir a mis solicitudes');
  });
});
