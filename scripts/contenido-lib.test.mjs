import { test } from 'node:test';
import assert from 'node:assert/strict';
import { separarSecciones, unirSecciones, estadoEnlace, armarCapitulos } from './contenido-lib.mjs';

const TXT = '=================\nseccion 1.1\n=================\n\nTexto uno\n\n=================\nseccion 1.2\n=================\n\nTexto dos\n';

test('separa y vuelve a unir las secciones', () => {
  const s = separarSecciones(TXT);
  assert.deepEqual(s, { '1.1': 'Texto uno', '1.2': 'Texto dos' });
  assert.deepEqual(separarSecciones(unirSecciones([{ numero: '1.1', ejemplosTexto: 'Texto uno' }, { numero: '1.2', ejemplosTexto: 'Texto dos' }])), s);
});

test('clasifica los enlaces', () => {
  assert.equal(estadoEnlace('https://youtu.be/x'), 'ok');
  assert.equal(estadoEnlace('https://www.youtube.com/@IngenieriaParaTodosOficial/'), 'canal');
  assert.equal(estadoEnlace('Descargar aqui:'), 'invalido');
  assert.equal(estadoEnlace(''), 'vacio');
});

test('detecta errores antes de cargar', () => {
  const indice = { capitulos: [{ id: '1', titulo: 'Ecuaciones', subtemas: [
    { numero: '1.1', titulo: 'A', youtubeUrl: 'https://youtu.be/a', pdfUrl: 'Descargar aqui:' },
    { numero: '1.3', titulo: 'C', youtubeUrl: '', pdfUrl: '' },
  ] }] };
  const { errores, documentos } = armarCapitulos(indice, { '1': separarSecciones(TXT) });
  assert.ok(errores.some(e => e.includes('1.1') && e.includes('PDF')));
  assert.ok(errores.some(e => e.includes('seccion 1.3')));
  assert.ok(errores.some(e => e.startsWith('1.2') && e.includes('no en capitulos.json')));
  assert.equal(documentos['1'].subtemas[0].ejemplosTexto, 'Texto uno');
});
