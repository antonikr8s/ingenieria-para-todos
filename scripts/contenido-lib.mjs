// Lógica del script de contenido, sin red ni Firebase, para poder probarla con `node --test`.

export const CANAL_YOUTUBE = 'https://www.youtube.com/@IngenieriaParaTodosOficial';
const ENLACE = /^https:\/\/\S+$/;
const SEPARADOR = /^=+\s*\r?\n\s*seccion\s+(\d+\.\d+)\s*\r?\n\s*=+\s*$/gim;

/** Separa un capitulo-N.txt (formato de Cap1.txt) en { '1.1': texto, '1.2': texto, … } */
export function separarSecciones(texto) {
  const secciones = {};
  const partes = texto.replace(/^\uFEFF/, '').split(SEPARADOR);
  // partes = [antes, '1.1', texto, '1.2', texto, …]
  for (let i = 1; i < partes.length; i += 2) {
    const numero = partes[i];
    if (numero in secciones) throw new Error(`La sección ${numero} aparece dos veces`);
    secciones[numero] = partes[i + 1].replace(/^\s*\r?\n/, '').replace(/\s+$/, '');
  }
  return secciones;
}

/** Arma el texto de un capitulo-N.txt a partir de las secciones (lo inverso de separarSecciones) */
export function unirSecciones(subtemas) {
  return subtemas
    .map(s => `=================\nseccion ${s.numero}\n=================\n\n${(s.ejemplosTexto ?? '').trim()}\n`)
    .join('\n');
}

/** Estado de un enlace: ok, canal (solo el canal general), vacio o invalido */
export function estadoEnlace(url) {
  const u = (url ?? '').trim();
  if (!u) return 'vacio';
  if (!ENLACE.test(u)) return 'invalido';
  return u.replace(/\/$/, '') === CANAL_YOUTUBE ? 'canal' : 'ok';
}

/**
 * Junta capitulos.json con los textos y revisa todo.
 * Devuelve los documentos listos para Firestore, los errores (impiden cargar) y los avisos.
 */
export function armarCapitulos(indice, textos) {
  const errores = [];
  const avisos = [];
  const documentos = {};

  for (const cap of indice.capitulos ?? []) {
    const donde = `Capítulo ${cap.id}`;
    if (!/^\d+$/.test(String(cap.id ?? ''))) { errores.push(`${donde}: id inválido`); continue; }
    if (!cap.titulo?.trim()) errores.push(`${donde}: falta el título`);
    const secciones = textos[cap.id];
    if (!secciones) { errores.push(`${donde}: falta contenido/capitulo-${cap.id}.txt`); continue; }

    const numeros = new Set();
    const subtemas = (cap.subtemas ?? []).map(s => {
      const n = String(s.numero ?? '');
      if (!n.startsWith(cap.id + '.')) errores.push(`${donde}: el subtema «${n}» no es de este capítulo`);
      if (numeros.has(n)) errores.push(`${donde}: el subtema ${n} está repetido`);
      numeros.add(n);
      if (!s.titulo?.trim()) errores.push(`${n}: falta el título`);

      const texto = secciones[n];
      if (texto === undefined) errores.push(`${n}: no hay «seccion ${n}» en capitulo-${cap.id}.txt`);
      else if (!texto.trim() || /^Próximamente/i.test(texto.trim())) avisos.push(`${n}: sin teoría todavía`);

      for (const [campo, nombre] of [['youtubeUrl', 'video'], ['pdfUrl', 'PDF']]) {
        const estado = estadoEnlace(s[campo]);
        if (estado === 'invalido') errores.push(`${n}: el enlace del ${nombre} no es una URL https («${String(s[campo]).slice(0, 40)}»)`);
        else if (estado === 'canal') avisos.push(`${n}: el ${nombre} enlaza solo al canal, no a su video`);
        else if (estado === 'vacio') avisos.push(`${n}: sin enlace de ${nombre}`);
      }
      return { numero: n, titulo: (s.titulo ?? '').trim(), ejemplosTexto: texto ?? '', youtubeUrl: (s.youtubeUrl ?? '').trim(), pdfUrl: (s.pdfUrl ?? '').trim() };
    });

    for (const n of Object.keys(secciones)) {
      if (!numeros.has(n)) errores.push(`${n}: está en capitulo-${cap.id}.txt pero no en capitulos.json`);
    }
    documentos[cap.id] = { titulo: cap.titulo.trim(), descripcion: (cap.descripcion ?? '').trim(), subtemas };
  }
  return { documentos, errores, avisos };
}

/** Mismo orden de campos y sin espacios sobrantes, para comparar lo de Firestore con lo de los archivos */
export function normalizarCapitulo(c) {
  const texto = v => String(v ?? '').trim();
  return {
    titulo: texto(c.titulo),
    descripcion: texto(c.descripcion),
    subtemas: (c.subtemas ?? []).map(s => ({
      numero: texto(s.numero), titulo: texto(s.titulo), ejemplosTexto: String(s.ejemplosTexto ?? '').replace(/\r\n/g, '\n').trim(),
      youtubeUrl: texto(s.youtubeUrl), pdfUrl: texto(s.pdfUrl),
    })),
  };
}

