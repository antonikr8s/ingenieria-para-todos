import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Auth } from '../../core/services/auth/auth';
import { authFalso, notificacionesFalsas } from '../../testing/fakes';
import { Header } from './header';

describe('Menú de la cuenta', () => {
  function abrir(proveedor: string) {
    TestBed.configureTestingModule({ imports: [Header], providers: [provideRouter([]), authFalso(), notificacionesFalsas()] });
    const auth = TestBed.inject(Auth) as any;
    auth.currentUser.set({ email: 'ana@ejemplo.com', displayName: 'Ana Ruiz', providerData: [{ providerId: proveedor }] });
    const f = TestBed.createComponent(Header);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('[aria-label="Mi cuenta"]')!.click();
    f.detectChanges();
    return { f, el, auth, menu: () => el.querySelector('#menu-cuenta') };
  }

  it('muestra el correo, envía el enlace a ese correo y se cierra al tocar fuera', async () => {
    const { f, auth, menu } = abrir('password');
    const enviados: string[] = [];
    auth.resetPassword = async (c: string) => { enviados.push(c); };
    expect(menu()!.textContent).toContain('ana@ejemplo.com');
    expect(menu()!.textContent).not.toContain('Cerrar sesión');

    menu()!.querySelector('button')!.click();
    await f.whenStable();
    f.detectChanges();
    expect(enviados).toEqual(['ana@ejemplo.com']);
    expect(menu()!.textContent).toContain('Te enviamos un enlace');

    document.body.click();
    f.detectChanges();
    expect(menu()).toBeNull();
  });

  it('si falla lo dice y deja reintentar', async () => {
    const { f, auth, menu } = abrir('password');
    auth.resetPassword = async () => { throw { code: 'auth/too-many-requests' }; };
    menu()!.querySelector('button')!.click();
    await f.whenStable();
    f.detectChanges();
    expect(menu()!.textContent).toContain('Espera un minuto');
    expect(menu()!.querySelector('button')!.disabled).toBe(false);
  });

  it('con Google no ofrece cambiar la contraseña', () => {
    const { menu } = abrir('google.com');
    expect(menu()!.textContent).toContain('Tu contraseña es la de Google');
    expect(menu()!.querySelector('button')).toBeNull();
  });
});
