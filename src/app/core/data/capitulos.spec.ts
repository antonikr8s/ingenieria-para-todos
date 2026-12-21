import { CAPITULOS, CAPITULO_NO_SEGURO, nombreCapitulo } from './capitulos';

describe('capitulos', () => {
  it('arma el nombre completo del capítulo', () => {
    expect(nombreCapitulo('2')).toBe('Capítulo 2: Álgebra de Matrices');
  });

  it('«No estoy seguro» no se muestra como un capítulo', () => {
    expect(nombreCapitulo(CAPITULO_NO_SEGURO)).toBe('Capítulo no indicado');
  });

  it('el capítulo 4 no se ofrece mientras no tenga contenido', () => {
    expect(CAPITULOS.filter(c => c.disponible).map(c => c.id)).toEqual(['1', '2', '3']);
  });
});
