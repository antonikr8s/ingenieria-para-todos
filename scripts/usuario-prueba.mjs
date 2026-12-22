#!/usr/bin/env node
// Cuenta de estudiante de prueba, para capturas y pruebas sin datos personales.
// Queda con el correo ya verificado (a un correo inventado no le llega el enlace).
//
//   npm run usuario:prueba -- crear correo@ejemplo.com "Nombre Apellido"   Pide la contraseña y crea la cuenta
//   npm run usuario:prueba -- borrar correo@ejemplo.com --si               Borra la cuenta y sus solicitudes
//
// Solo borra cuentas creadas con este script (llevan la marca «prueba»).
// Usa la clave de la cuenta de servicio, guardada FUERA del repositorio:
//   $env:GOOGLE_APPLICATION_CREDENTIALS = "C:\ruta\fuera\del\repo\clave.json"
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const PROYECTO = 'ingenieria-para-todos-ups-1808';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Los mismos requisitos del registro de la página
const SEGURA = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/;
const [accion = '', correo = '', nombre = ''] = process.argv.slice(2).filter(a => !a.startsWith('--'));

async function claveDeServicio() {
  const ruta = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!ruta) throw new Error('Falta la clave: define GOOGLE_APPLICATION_CREDENTIALS con la ruta del JSON (fuera del repositorio)');
  const absoluta = path.resolve(ruta);
  if (absoluta.toLowerCase().startsWith(RAIZ.toLowerCase() + path.sep)) throw new Error('La clave está dentro del repositorio. Muévela a otra carpeta antes de seguir');
  return JSON.parse(await readFile(absoluta, 'utf8'));
}

/** Pide la contraseña sin mostrarla, para que no quede en el historial de la terminal */
function pedirContrasena() {
  return new Promise(resolve => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
    rl.question('Contraseña (no se ve mientras la escribes): ', r => { rl.close(); console.log(); resolve(r); });
    rl._writeToOutput = () => {};
  });
}

async function crear(auth) {
  if (!nombre.trim()) throw new Error('Falta el nombre, entre comillas: "Nombre Apellido"');
  const password = await pedirContrasena();
  if (!SEGURA.test(password)) throw new Error('La contraseña necesita 8 caracteres, mayúscula, minúscula, número y símbolo');
  const { uid } = await auth.createUser({ email: correo, password, displayName: nombre.trim(), emailVerified: true });
  await auth.setCustomUserClaims(uid, { prueba: true });
  console.log(`Listo: ${correo} ya puede iniciar sesión como estudiante`);
}

async function borrar(auth, db) {
  const usuario = await auth.getUserByEmail(correo);
  if (usuario.customClaims?.prueba !== true) throw new Error('Esa cuenta no se creó con este script. No se borró nada');
  const solicitudes = await db.collection('peticiones').where('uid_estudiante', '==', usuario.uid).get();
  if (!process.argv.includes('--si')) {
    return console.log(`Se borrarían la cuenta ${correo} y ${solicitudes.size} solicitudes, sin poder recuperarlas. Para borrarlas agrega «--si»`);
  }
  for (const s of solicitudes.docs) await s.ref.delete();
  await db.doc(`limitesSolicitudes/${usuario.uid}`).delete();
  await auth.deleteUser(usuario.uid);
  console.log(`Listo: se borraron ${correo} y ${solicitudes.size} solicitudes`);
}

async function main() {
  if (!['crear', 'borrar'].includes(accion) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    throw new Error('Uso: npm run usuario:prueba -- crear correo@ejemplo.com "Nombre Apellido"  |  borrar correo@ejemplo.com --si');
  }
  const { initializeApp, cert } = await import('firebase-admin/app');
  const { getAuth } = await import('firebase-admin/auth');
  const { getFirestore } = await import('firebase-admin/firestore');
  const clave = await claveDeServicio();
  if (clave.project_id !== PROYECTO) throw new Error(`La clave es de otro proyecto (${clave.project_id})`);
  initializeApp({ credential: cert(clave), projectId: PROYECTO });
  await (accion === 'crear' ? crear(getAuth()) : borrar(getAuth(), getFirestore()));
}

const MENSAJES = { 'auth/user-not-found': 'No hay una cuenta con ese correo', 'auth/email-already-exists': 'Ya hay una cuenta con ese correo' };
main().catch(e => { console.error('Error:', MENSAJES[e.code] ?? e.message); process.exit(1); });
