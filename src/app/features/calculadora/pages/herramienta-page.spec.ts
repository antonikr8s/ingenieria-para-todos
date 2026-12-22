import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { HerramientaPage } from './herramienta-page';

describe('HerramientaPage', () => {
  it('avisa de casillas mal escritas, resuelve un ejemplo y empieza de cero al cambiar de herramienta', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'calculadora/:id', component: HerramientaPage }])] });
    const harness = await RouterTestingHarness.create();
    const pagina = await harness.navigateByUrl('/calculadora/sistemas', HerramientaPage);
    const el = harness.routeNativeElement!;

    pagina.resolver();
    expect(pagina.mensaje()).toContain('Escribe los valores');

    pagina.escribir('A', [{ fila: 0, columna: 1, valor: 'x' }]);
    pagina.resolver();
    harness.detectChanges();
    expect(el.querySelectorAll('.celda-error').length).toBe(1);
    expect(pagina.resultado()).toBeNull();

    pagina.cargarEjemplo(pagina.motor().ejemplos[0]);
    pagina.resolver();
    harness.detectChanges();
    expect(el.textContent).toContain('El sistema tiene solución única');
    const detallados = el.querySelectorAll('ol > li').length;
    pagina.detallado.set(false);
    harness.detectChanges();
    expect(el.querySelectorAll('ol > li').length).toBeLessThan(detallados);

    await harness.navigateByUrl('/calculadora/inversa', HerramientaPage);
    expect(pagina.resultado()).toBeNull();
    expect(pagina.valores()).toEqual({});
  });
});
