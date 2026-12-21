import { Injectable, inject, signal } from '@angular/core';
import { Firestore, collection, query, where, onSnapshot } from '@angular/fire/firestore';
import { Auth as FirebaseAuth, authState } from '@angular/fire/auth';
import { isAdminUser } from '../../auth/admin-access';

@Injectable({ providedIn: 'root' })
export class NotificacionesService {
  private firestore = inject(Firestore);
  private firebaseAuth = inject(FirebaseAuth);

  // Cuántas solicitudes están Pendientes (para el admin)
  pendientesAdmin = signal(0);

  // Cuántas solicitudes del estudiante fueron respondidas y aún no vistas
  respondidasNoVistas = signal(0);

  /** Escucha activa; se cancela al cambiar de sesión para no acumular escuchas. */
  private dejarDeEscuchar?: () => void;

  constructor() {
    authState(this.firebaseAuth).subscribe(user => {
      this.dejarDeEscuchar?.();
      this.dejarDeEscuchar = undefined;
      this.pendientesAdmin.set(0);
      this.respondidasNoVistas.set(0);

      if (!user) return;

      this.dejarDeEscuchar = isAdminUser(user)
        ? this.escucharPendientesAdmin()
        : this.escucharRespondidasEstudiante(user.uid);
    });
  }

  private escucharPendientesAdmin() {
    const peticionesRef = collection(this.firestore, 'peticiones');
    const q = query(peticionesRef, where('estado', '==', 'Pendiente'));

    return onSnapshot(
      q,
      snapshot => this.pendientesAdmin.set(snapshot.size),
      error => console.error('No se pudieron escuchar las solicitudes pendientes:', error),
    );
  }

  private escucharRespondidasEstudiante(uid: string) {
    const peticionesRef = collection(this.firestore, 'peticiones');
    const q = query(
      peticionesRef,
      where('uid_estudiante', '==', uid),
      where('estado', '==', 'Respondida'),
      where('vistoPorEstudiante', '==', false)
    );

    return onSnapshot(
      q,
      snapshot => this.respondidasNoVistas.set(snapshot.size),
      error => console.error('No se pudieron escuchar tus respuestas:', error),
    );
  }
}
