import { TestBed } from '@angular/core/testing';
import { CapitulosService, MaterialesCapitulo } from '../../../core/services/capitulos/capitulos.service';
import { enlaceDrive } from '../../../core/data/materiales';
import { MaterialesCapituloForm } from './materiales-capitulo';

describe('Materiales del capítulo', () => {
  it('descarta los textos de relleno', () => {
    expect([undefined, '', 'descargar', ' https://drive.google.com/x '].map(enlaceDrive)).toEqual([null, null, null, 'https://drive.google.com/x']);
  });

  it('no guarda enlaces malos, guarda los buenos y permite vaciarlos', async () => {
    const guardados: [string, MaterialesCapitulo][] = [];
    let falla = false;
    TestBed.configureTestingModule({
      imports: [MaterialesCapituloForm],
      providers: [{ provide: CapitulosService, useValue: { guardarMateriales: async (id: string, m: MaterialesCapitulo) => { if (falla) throw new Error('red'); guardados.push([id, m]); } } }],
    });
    const f = TestBed.createComponent(MaterialesCapituloForm);
    f.componentRef.setInput('capitulo', '1');
    f.componentRef.setInput('materiales', { diapositivasUrl: 'https://drive.google.com/a', solucionarioUrl: '' });
    const c = f.componentInstance;
    c.cambio.subscribe(m => f.componentRef.setInput('materiales', m));
    f.detectChanges();
    expect(c.hayCambios()).toBe(false);

    c.editar('solucionarioUrl', 'descargar');
    await c.guardar();
    expect(guardados.length).toBe(0);

    c.editar('solucionarioUrl', ' https://drive.google.com/b ');
    c.editar('diapositivasUrl', '');
    falla = true;
    await c.guardar();
    expect([c.error() !== '', c.hayCambios()]).toEqual([true, true]);

    falla = false;
    await c.guardar();
    f.detectChanges();
    expect(guardados).toEqual([['1', { diapositivasUrl: '', solucionarioUrl: 'https://drive.google.com/b' }]]);
    expect(c.hayCambios()).toBe(false);
    expect((f.nativeElement as HTMLElement).textContent).toContain('Guardado, ya se ve en la página');
  });
});
