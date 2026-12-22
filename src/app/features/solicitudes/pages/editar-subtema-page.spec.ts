import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { CapitulosService, Subtema } from '../../../core/services/capitulos/capitulos.service';
import { EditarSubtemaPage, bloquesSinCerrar, revisarVideo } from './editar-subtema-page';
import { revisarPdf } from '../../../core/data/materiales';

describe('Editar subtema', () => {
  it('revisa los enlaces y los bloques sin cerrar', () => {
    expect(['', 'descargar', 'http://x.com', 'https://drive.google.com/x'].map(u => revisarPdf(u).tipo)).toEqual(['vacio', 'error', 'error', 'ok']);
    expect(['', 'https://www.youtube.com/@IngenieriaParaTodosOficial', 'https://drive.google.com/x', 'https://youtu.be/abc', 'https://www.youtube.com/watch?v=abc'].map(u => revisarVideo(u).tipo))
      .toEqual(['vacio', 'aviso', 'error', 'ok', 'ok']);
    expect(bloquesSinCerrar('[TEOREMA] a [/TEOREMA] [DEFINICION] b')).toEqual(['DEFINICION']);
  });

  async function abrir(guardar: (o: Subtema, c: Partial<Subtema>) => Promise<Subtema>) {
    const subtema: Subtema = { numero: '2.1', titulo: 'Operaciones', ejemplosTexto: 'Próximamente...', youtubeUrl: 'https://www.youtube.com/@IngenieriaParaTodosOficial', pdfUrl: 'descargar' };
    TestBed.configureTestingModule({
      imports: [EditarSubtemaPage],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ capitulo: '2', subtema: '2.1' }) } } },
        { provide: CapitulosService, useValue: { obtenerCapitulo: async () => ({ titulo: '', descripcion: '', subtemas: [subtema] }), guardarSubtema: (_: string, o: Subtema, c: Partial<Subtema>) => guardar(o, c) } },
      ],
    });
    const fixture = TestBed.createComponent(EditarSubtemaPage);
    fixture.detectChanges();
    await new Promise(r => setTimeout(r));
    fixture.detectChanges();
    return { fixture, pagina: fixture.componentInstance };
  }

  it('no guarda con enlaces malos; con buenos guarda los tres campos y queda sin cambios', async () => {
    const guardados: Partial<Subtema>[] = [];
    const { fixture, pagina } = await abrir(async (o, c) => { guardados.push(c); return { ...o, ...c }; });
    expect([pagina.pdf(), pagina.teoria(), pagina.hayCambios()]).toEqual(['', '', false]);

    pagina.editar('pdf', 'descargar');
    await pagina.guardar();
    expect(guardados.length).toBe(0);

    pagina.editar('pdf', ' https://drive.google.com/x ');
    pagina.editar('video', 'https://youtu.be/abc');
    pagina.editar('teoria', '');
    await pagina.guardar();
    fixture.detectChanges();
    expect(guardados).toEqual([{ pdfUrl: 'https://drive.google.com/x', youtubeUrl: 'https://youtu.be/abc', ejemplosTexto: 'Próximamente...' }]);
    expect(pagina.hayCambios()).toBe(false);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Guardado, ya se ve en la página');
  });

  it('si otra persona lo cambió avisa y conserva lo escrito', async () => {
    const { pagina } = await abrir(async () => { throw new Error('SUBTEMA_CAMBIADO'); });
    pagina.editar('teoria', 'Mi teoría');
    await pagina.guardar();
    expect(pagina.error()).toContain('se cambió en otro lugar');
    expect([pagina.teoria(), pagina.hayCambios()]).toEqual(['Mi teoría', true]);
  });
});
