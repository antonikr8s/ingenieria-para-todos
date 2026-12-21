import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  collection,
  query,
  where,
  getDocs,
  orderBy,
  serverTimestamp,
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  updateDoc
} from '@angular/fire/firestore';

const DIA_MS = 24 * 60 * 60 * 1000;
const ESPERA_MS = 14 * DIA_MS;

// Interfaz local para mantener el tipado fuerte
export interface Solicitud {
  id?: string;
  uid_estudiante: string;
  correo_estudiante: string;
  nombre_estudiante: string;
  capitulo: string;
  imagen_url: string;
  descripcion: string;
  fecha_creacion?: any;
  fecha_respuesta?: any;
  estado: 'Pendiente' | 'Respondida';
  respuesta?: string;
  respuestaImagenUrl?: string;
  /** Enlace opcional al video de la resolución (pendiente de las reglas, E21) */
  respuestaVideoUrl?: string;
  vistoPorEstudiante?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class SolicitudesService {
  private firestore = inject(Firestore);

  // Hacemos referencia a la colección 'peticiones' en Firestore
  private peticionesRef = collection(this.firestore, 'peticiones');

  private limiteRef(uid: string) {
    return doc(this.firestore, 'limitesSolicitudes', uid);
  }

  /**
   * 1. Verifica si el estudiante puede enviar un nuevo ejercicio (regla de 14 días).
   * Lee limitesSolicitudes/{uid}, el mismo documento que revisan las reglas de Firestore,
   * así la página y el bloqueo real nunca se contradicen y no hace falta un índice.
   */
  async verificarDisponibilidad(uidEstudiante: string): Promise<{ puede: boolean, diasRestantes: number, fechaDisponible?: Date }> {
    const snapshot = await getDoc(this.limiteRef(uidEstudiante));
    const ultima = snapshot.data()?.['ultimaSolicitud']?.toDate?.() as Date | undefined;
    if (!ultima) return { puede: true, diasRestantes: 0 };

    const fechaDisponible = new Date(ultima.getTime() + ESPERA_MS);
    const faltanMs = fechaDisponible.getTime() - Date.now();
    if (faltanMs <= 0) return { puede: true, diasRestantes: 0 };

    // Hacia arriba: si faltan 2 horas todavía falta «1 día», no 0.
    return { puede: false, diasRestantes: Math.ceil(faltanMs / DIA_MS), fechaDisponible };
  }


  /**
   * 2. Crea una nueva solicitud en Firestore
   */
  async crearSolicitud(solicitud: Partial<Solicitud>) {
    const uid = solicitud.uid_estudiante;
    if (!uid) throw new Error('Falta la identidad del estudiante');

    const solicitudRef = doc(this.peticionesRef);
    const limiteRef = this.limiteRef(uid);
    const ahora = Date.now();
    const esperaMs = ESPERA_MS;

    await runTransaction(this.firestore, async transaction => {
      const limiteSnap = await transaction.get(limiteRef);
      const ultimaSolicitud = limiteSnap.data()?.['ultimaSolicitud']?.toDate?.() as Date | undefined;
      if (ultimaSolicitud && ahora < ultimaSolicitud.getTime() + esperaMs) {
        const fechaDisponible = new Date(ultimaSolicitud.getTime() + esperaMs);
        const error = new Error('REQUEST_COOLDOWN');
        (error as Error & { fechaDisponible?: Date }).fechaDisponible = fechaDisponible;
        throw error;
      }

      transaction.set(solicitudRef, {
        ...solicitud,
        fecha_creacion: serverTimestamp(),
        estado: 'Pendiente',
        vistoPorEstudiante: true
      });
      transaction.set(limiteRef, {
        uid_estudiante: uid,
        ultimaSolicitud: serverTimestamp(),
        solicitudId: solicitudRef.id
      });
    });
    return solicitudRef;
  }

  /**
   * 3. Obtiene todas las solicitudes de un estudiante, ordenadas de más reciente a más antigua
   */
  /** Una solicitud por su id (las reglas solo la dejan leer a su estudiante y al tutor) */
  async obtenerSolicitud(id: string): Promise<Solicitud | null> {
    const snapshot = await getDoc(doc(this.firestore, 'peticiones', id));
    return snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as Solicitud) : null;
  }

  async obtenerMisSolicitudes(uidEstudiante: string): Promise<Solicitud[]> {
    const q = query(
      this.peticionesRef,
      where('uid_estudiante', '==', uidEstudiante),
      orderBy('fecha_creacion', 'desc')
    );

    const snapshot = await getDocs(q);

    const solicitudes = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Solicitud));

    // Ordenamos por "última actividad": si tiene fecha_respuesta, usamos esa;
    // si no, usamos fecha_creacion. Así lo más recientemente respondido queda primero.
    return solicitudes.sort((a, b) => {
      const fechaA = a.fecha_respuesta?.toDate?.() ?? a.fecha_creacion?.toDate?.() ?? new Date(0);
      const fechaB = b.fecha_respuesta?.toDate?.() ?? b.fecha_creacion?.toDate?.() ?? new Date(0);
      return fechaB.getTime() - fechaA.getTime();
    });
  }

  /**
   * 4. Escucha en tiempo real todas las solicitudes (panel del tutor).
   * Devuelve la función para dejar de escuchar; hay que llamarla al salir de la página.
   */
  escucharTodasLasSolicitudes(alCambiar: (solicitudes: Solicitud[]) => void, alFallar: (error: unknown) => void): () => void {
    const q = query(this.peticionesRef, orderBy('fecha_creacion', 'desc'));
    return onSnapshot(
      q,
      snapshot => alCambiar(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Solicitud))),
      alFallar,
    );
  }

  /**
   * 5. El admin responde una solicitud: guarda el texto y cambia el estado
   */
  async responderSolicitud(id: string, respuesta: string, respuestaImagenUrl: string, respuestaVideoUrl = '') {
    const solicitudRef = doc(this.firestore, 'peticiones', id);
    return updateDoc(solicitudRef, {
      respuesta: respuesta,
      respuestaImagenUrl,
      // Solo se guarda si el tutor puso un enlace: así las reglas viejas siguen aceptando las respuestas sin video
      ...(respuestaVideoUrl ? { respuestaVideoUrl } : {}),
      estado: 'Respondida',
      vistoPorEstudiante: false,
      fecha_respuesta: serverTimestamp()
    });
  }

  async marcarComoVisto(id: string) {
    const solicitudRef = doc(this.firestore, 'peticiones', id);
    return updateDoc(solicitudRef, {
      vistoPorEstudiante: true
    });
  }

}
