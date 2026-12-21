import { Solicitud } from '../../../core/services/solicitudes/solicitudes.service';

/** Fecha de Firestore (Timestamp), Date o nada → Date | null */
export function aFecha(valor: unknown): Date | null {
  if (!valor) return null;
  if (valor instanceof Date) return valor;
  const conToDate = valor as { toDate?: () => Date };
  return typeof conToDate.toDate === 'function' ? conToDate.toDate() : null;
}

/** Código corto y legible de la solicitud: «#A1B2C3» */
export function codigoSolicitud(s: Pick<Solicitud, 'id'>): string {
  return '#' + (s.id ?? '').slice(0, 6).toUpperCase();
}

export const ENLACE_VALIDO = /^https?:\/\//;
