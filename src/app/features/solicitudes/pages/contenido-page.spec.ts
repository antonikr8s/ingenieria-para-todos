import { revisarSubtema } from './contenido-page';
import { tiempoMedioRespuesta, codigoSolicitud } from '../../../shared/components/solicitud/solicitud-util';

describe('Contenido del curso', () => {
  const base = { numero: '1.5', titulo: 'x', ejemplosTexto: 'Teoría', youtubeUrl: '', pdfUrl: '' };

  it('marca teoría, video propio, solo canal y enlaces inválidos', () => {
    expect(revisarSubtema('1', { ...base, youtubeUrl: 'https://youtu.be/abc', pdfUrl: 'https://drive.google.com/x' }))
      .toEqual({ numero: '1.5', titulo: 'x', teoria: true, video: 'ok', pdf: 'ok' });
    expect(revisarSubtema('1', { ...base, youtubeUrl: 'https://www.youtube.com/@IngenieriaParaTodosOficial', pdfUrl: 'Descargar aqui:' }))
      .toMatchObject({ video: 'canal', pdf: 'invalido' });
    expect(revisarSubtema('1', { ...base, ejemplosTexto: 'Próximamente...' })).toMatchObject({ teoria: false, video: 'no', pdf: 'no' });
  });

  it('usa el PDF de Drive de materiales aunque Firestore no tenga enlace', () => {
    expect(revisarSubtema('1', { ...base, numero: '1.1', pdfUrl: 'Descargar aqui:' }).pdf).toBe('ok');
  });
});

describe('Ayudas de solicitudes', () => {
  it('calcula el tiempo medio de respuesta y el código corto', () => {
    const t = (d: string) => ({ toDate: () => new Date(d) });
    expect(tiempoMedioRespuesta([
      { fecha_creacion: t('2026-12-01T10:00'), fecha_respuesta: t('2026-12-01T20:00') },
      { fecha_creacion: t('2026-12-02T10:00'), fecha_respuesta: t('2026-12-03T00:00') },
    ] as any)).toBe('12 h');
    expect(tiempoMedioRespuesta([])).toBe('—');
    expect(codigoSolicitud({ id: 'abc123xyz' })).toBe('#ABC123');
  });
});
