import { isAdminUser } from './admin-access';

describe('isAdminUser', () => {
  const admin = { email: 'antoniogordillo.1808@gmail.com', emailVerified: true } as any;

  it('acepta la cuenta del tutor verificada', () => {
    expect(isAdminUser(admin)).toBe(true);
  });

  it('rechaza la misma cuenta sin verificar', () => {
    expect(isAdminUser({ ...admin, emailVerified: false })).toBe(false);
  });

  it('rechaza otras cuentas y la falta de sesión', () => {
    expect(isAdminUser({ email: 'otro@gmail.com', emailVerified: true } as any)).toBe(false);
    expect(isAdminUser(null)).toBe(false);
  });
});
