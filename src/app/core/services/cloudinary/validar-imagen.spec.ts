import { validarImagen } from './cloudinary.service';

const archivo = (tipo: string, bytes: number) => ({ type: tipo, size: bytes }) as File;

describe('validarImagen', () => {
  it('acepta JPG y PNG de hasta 10 MB', () => {
    expect(validarImagen(archivo('image/jpeg', 2_000_000))).toBe('');
    expect(validarImagen(archivo('image/png', 10 * 1024 * 1024))).toBe('');
  });

  it('rechaza otros tipos y archivos grandes', () => {
    expect(validarImagen(archivo('application/pdf', 1000))).toContain('JPG o PNG');
    expect(validarImagen(archivo('image/png', 10 * 1024 * 1024 + 1))).toContain('10 MB');
  });
});
