#!/usr/bin/env node
// Marca (o desmarca) una cuenta como tutor con el custom claim «admin: true» (S4).
//
//   npm run tutor -- ver correo@ejemplo.com          Muestra si la cuenta es tutor
//   npm run tutor -- dar correo@ejemplo.com --si     Le da el rol de tutor
//   npm run tutor -- quitar correo@ejemplo.com --si  Se lo quita
//
// Usa la clave de la cuenta de servicio, guardada FUERA del repositorio:
//   $env:GOOGLE_APPLICATION_CREDENTIALS = "C:\ruta\fuera\del\repo\clave.json"
// La persona debe cerrar sesión y volver a entrar para que el cambio se note.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROYECTO = 'ingenieria-para-todos-ups-1808';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [accion = '', correo = ''] = process.argv.slice(2).filter(a => !a.startsWith('--'));

async function claveDeServicio() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  const ruta = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!ruta) throw new Error('Falta la clave: define GOOGLE_APPLICATION_CREDENTIALS con la ruta del JSON (fuera del repositorio)');
  const absoluta = path.resolve(ruta);
  if (absoluta.toLowerCase().startsWith(RAIZ.toLowerCase() + path.sep)) throw new Error('La clave está dentro del repositorio. Muévela a otra carpeta antes de seguir');
  return JSON.parse(await readFile(absoluta, 'utf8'));
}

async function main() {
  if (!['ver', 'dar', 'quitar'].includes(accion) || !correo.includes('@')) {
    throw new Error('Uso: npm run tutor -- ver|dar|quitar correo@ejemplo.com [--si]');
  }
  const { initializeApp, cert } = await import('firebase-admin/app');
  const { getAuth } = await import('firebase-admin/auth');
  initializeApp({ credential: cert(await claveDeServicio()), projectId: PROYECTO });
  const auth = getAuth();

  const usuario = await auth.getUserByEmail(correo);
  const claims = usuario.customClaims ?? {};
  console.log(`${correo}: ${claims.admin === true ? 'es tutor' : 'no es tutor'}${usuario.emailVerified ? '' : ' (correo sin verificar)'}`);
  if (accion === 'ver') return;

  const quiere = accion === 'dar';
  if ((claims.admin === true) === quiere) return console.log('No hay nada que cambiar');
  if (quiere && !usuario.emailVerified) throw new Error('La cuenta debe tener el correo verificado');
  if (!process.argv.includes('--si')) return console.log(`No se cambió nada. Para ${accion} el rol agrega «--si»`);

  const nuevos = { ...claims };
  if (quiere) nuevos.admin = true; else delete nuevos.admin;
  await auth.setCustomUserClaims(usuario.uid, nuevos);
  console.log(`Listo: ${correo} ${quiere ? 'ahora es tutor' : 'ya no es tutor'}. Debe cerrar sesión y volver a entrar`);
}

main().catch(e => { console.error('Error:', e.code === 'auth/user-not-found' ? 'No hay una cuenta con ese correo' : e.message); process.exit(1); });
