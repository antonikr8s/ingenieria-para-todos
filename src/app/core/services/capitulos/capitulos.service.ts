import { Injectable, inject } from '@angular/core';
import { Firestore, doc, getDoc, runTransaction, updateDoc } from '@angular/fire/firestore';

export interface Subtema {
  numero: string;
  titulo: string;
  ejemplosTexto: string;
  youtubeUrl: string;
  pdfUrl: string;
}

/** Enlaces de Drive del capítulo completo; vacío = no se muestra */
export interface MaterialesCapitulo {
  diapositivasUrl: string;
  solucionarioUrl: string;
}

export interface Capitulo extends Partial<MaterialesCapitulo> {
  id?: string;
  titulo: string;
  descripcion: string;
  subtemas: Subtema[];
}

@Injectable({
  providedIn: 'root',
})
export class CapitulosService {
  private firestore = inject(Firestore);

  async obtenerCapitulo(id: string): Promise<Capitulo | null> {
    const capituloRef = doc(this.firestore, 'capitulos', id);
    const snapshot = await getDoc(capituloRef);

    if (!snapshot.exists()) {
      return null;
    }

    return { id: snapshot.id, ...snapshot.data() } as Capitulo;
  }

  /** El tutor guarda las diapositivas y el solucionario; no toca los subtemas */
  async guardarMateriales(capituloId: string, { diapositivasUrl, solucionarioUrl }: MaterialesCapitulo): Promise<void> {
    await updateDoc(doc(this.firestore, 'capitulos', capituloId), { diapositivasUrl, solucionarioUrl });
  }

  /**
   * El tutor guarda un subtema. Lee el capítulo y lo escribe en la misma transacción para no
   * pisar los demás subtemas; si este cambió desde que se abrió, lanza SUBTEMA_CAMBIADO.
   */
  async guardarSubtema(
    capituloId: string, original: Subtema, cambios: Pick<Subtema, 'ejemplosTexto' | 'youtubeUrl' | 'pdfUrl'>,
  ): Promise<Subtema> {
    const ref = doc(this.firestore, 'capitulos', capituloId);
    return runTransaction(this.firestore, async transaccion => {
      const subtemas = [...(((await transaccion.get(ref)).data() as Capitulo | undefined)?.subtemas ?? [])];
      const i = subtemas.findIndex(s => s.numero === original.numero);
      const campos = ['ejemplosTexto', 'youtubeUrl', 'pdfUrl'] as const;
      if (i < 0 || campos.some(c => (subtemas[i][c] ?? '') !== (original[c] ?? ''))) throw new Error('SUBTEMA_CAMBIADO');
      subtemas[i] = { ...subtemas[i], ...cambios };
      transaccion.update(ref, { subtemas });
      return subtemas[i];
    });
  }
}