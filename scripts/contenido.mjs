#!/usr/bin/env node
// Contenido del curso: Firestore ⇄ archivos de la carpeta contenido/
//
//   npm run contenido:exportar   Lee Firestore (lectura pública, sin clave) y crea contenido/
//   npm run contenido:revisar    Revisa los archivos sin conectarse a nada
//   npm run contenido:cargar     Muestra qué cambiaría; con «-- --si» lo escribe en Firestore
//
// Para cargar hace falta la clave de la cuenta de servicio, guardada FUERA del repositorio:
//   $env:GOOGLE_APPLICATION_CREDENTIALS = "C:\ruta\fuera\del\repo\clave.json"
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { separarSecciones, unirSecciones, armarCapitulos, normalizarCapitulo } from './contenido-lib.mjs';

const PROYECTO = 'ingenieria-para-todos-ups-1808';
const CAPITULOS = ['1', '2', '3', '4'];
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CARPETA = path.join(RAIZ, 'contenido');
const INDICE = path.join(CARPETA, 'capitulos.json');

// ---------- Firestore por REST (solo lectura pública) ----------
function desdeValor(v) {
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values ?? []).map(desdeValor);
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields ?? {}).map(([k, x]) => [k, desdeValor(x)]));
  return undefined;
}

async function leerCapituloPublico(id) {
  const url = `https://firestore.googleapis.com/v1/projects/${PROYECTO}/databases/(default)/documents/capitulos/${id}`;
  const r = await fetch(url);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Firestore respondió ${r.status} al leer capitulos/${id}`);
  const doc = await r.json();
  return Object.fromEntries(Object.entries(doc.fields ?? {}).map(([k, v]) => [k, desdeValor(v)]));
}

// ---------- Archivos ----------
async function leerArchivos() {
  if (!existsSync(INDICE)) throw new Error('No existe contenido/capitulos.json. Corre primero: npm run contenido:exportar');
  const indice = JSON.parse(await readFile(INDICE, 'utf8'));
  const textos = {};
  for (const nombre of await readdir(CARPETA)) {
    const m = nombre.match(/^capitulo-(\d+)\.txt$/);
    if (m) textos[m[1]] = separarSecciones(await readFile(path.join(CARPETA, nombre), 'utf8'));
  }
  return armarCapitulos(indice, textos);
}

function mostrarRevision({ documentos, errores, avisos }) {
  for (const [id, d] of Object.entries(documentos)) console.log(`Capítulo ${id} · ${d.titulo}: ${d.subtemas.length} subtemas`);
  if (avisos.length) console.log(`\nAvisos (${avisos.length}):\n  ` + avisos.join('\n  '));
  if (errores.length) console.log(`\nErrores (${errores.length}), hay que corregirlos antes de cargar:\n  ` + errores.join('\n  '));
  else console.log('\nSin errores');
}

// ---------- Comandos ----------
async function exportar() {
  if (existsSync(INDICE) && !process.argv.includes('--reemplazar')) {
    throw new Error('contenido/ ya existe. Para sobrescribirlo con lo que hay en Firestore agrega «-- --reemplazar»');
  }
  await mkdir(CARPETA, { recursive: true });
  const indice = { capitulos: [] };
  for (const id of CAPITULOS) {
    const d = await leerCapituloPublico(id);
    if (!d) { console.log(`capitulos/${id}: no existe, se omite`); continue; }
    const subtemas = d.subtemas ?? [];
    indice.capitulos.push({
      id, titulo: d.titulo ?? '', descripcion: d.descripcion ?? '',
      subtemas: subtemas.map(s => ({ numero: s.numero, titulo: s.titulo, youtubeUrl: s.youtubeUrl ?? '', pdfUrl: s.pdfUrl ?? '' })),
    });
    await writeFile(path.join(CARPETA, `capitulo-${id}.txt`), unirSecciones(subtemas), 'utf8');
    console.log(`capitulos/${id}: ${subtemas.length} subtemas → contenido/capitulo-${id}.txt`);
  }
  await writeFile(INDICE, JSON.stringify(indice, null, 2) + '\n', 'utf8');
  console.log('Listo: contenido/capitulos.json');
}

async function claveDeServicio() {
  const ruta = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (process.env.FIREBASE_SERVICE_ACCOUNT) return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  if (!ruta) throw new Error('Falta la clave: define GOOGLE_APPLICATION_CREDENTIALS con la ruta del JSON (fuera del repositorio)');
  const absoluta = path.resolve(ruta);
  if (absoluta.toLowerCase().startsWith(RAIZ.toLowerCase() + path.sep)) {
    throw new Error('La clave está dentro del repositorio. Muévela a otra carpeta antes de seguir');
  }
  return JSON.parse(await readFile(absoluta, 'utf8'));
}

async function cargar() {
  const revision = await leerArchivos();
  mostrarRevision(revision);
  if (revision.errores.length) process.exit(1);

  console.log('\nComparando con Firestore:');
  const cambios = [];
  for (const [id, nuevo] of Object.entries(revision.documentos)) {
    const leido = await leerCapituloPublico(id);
    const actual = leido ? normalizarCapitulo(leido) : null;
    const nuevoNormal = normalizarCapitulo(nuevo);
    if (JSON.stringify(actual) === JSON.stringify(nuevoNormal)) {
      console.log(`  capitulos/${id}: sin cambios`);
      continue;
    }
    const antes = new Map((actual?.subtemas ?? []).map(s => [s.numero, JSON.stringify(s)]));
    const distintos = nuevoNormal.subtemas.filter(s => antes.get(s.numero) !== JSON.stringify(s)).map(s => s.numero);
    if (actual && (actual.titulo !== nuevoNormal.titulo || actual.descripcion !== nuevoNormal.descripcion)) distintos.unshift('título o descripción');
    console.log(`  capitulos/${id}: ${actual ? 'cambia' : 'nuevo'}${distintos.length ? ' (' + distintos.join(', ') + ')' : ''}`);
    cambios.push(id);
  }
  if (!cambios.length) return console.log('\nNada que cargar');
  console.log('\nOjo: cargar reemplaza lo que se haya editado en Tutor → Contenido. Para traer eso a los archivos: npm run contenido:exportar -- --reemplazar');
  if (!process.argv.includes('--si')) return console.log('\nNo se escribió nada. Para cargar estos cambios: npm run contenido:cargar -- --si');

  const { initializeApp, cert } = await import('firebase-admin/app');
  const { getFirestore } = await import('firebase-admin/firestore');
  initializeApp({ credential: cert(await claveDeServicio()), projectId: PROYECTO });
  const db = getFirestore();
  for (const id of cambios) {
    // merge: conserva las diapositivas y el solucionario, que solo se editan en la página
    await db.doc(`capitulos/${id}`).set(revision.documentos[id], { merge: true });
    console.log(`  capitulos/${id}: cargado`);
  }
}

const comando = process.argv[2] ?? 'revisar';
const acciones = { exportar, revisar: async () => mostrarRevision(await leerArchivos()), cargar };
if (!acciones[comando]) {
  console.error(`Comando desconocido: ${comando}. Usa exportar, revisar o cargar`);
  process.exit(1);
}
acciones[comando]().catch(e => { console.error('Error:', e.message); process.exit(1); });
