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

/** «hoy», «1 día», «5 días» desde la fecha hasta ahora */
export function tiempoDesde(fecha: Date | null, ahora = new Date()): string {
  if (!fecha) return '';
  const dias = Math.floor((ahora.getTime() - fecha.getTime()) / 864e5);
  return dias < 1 ? 'hoy' : dias === 1 ? '1 día' : `${dias} días`;
}

/** Tiempo medio entre el envío y la respuesta: «18 h» o «2,5 días» */
export function tiempoMedioRespuesta(solicitudes: Solicitud[]): string {
  const tiempos = solicitudes
    .map(s => [aFecha(s.fecha_creacion), aFecha(s.fecha_respuesta)] as const)
    .filter(([a, b]) => a && b)
    .map(([a, b]) => b!.getTime() - a!.getTime());
  if (!tiempos.length) return '—';
  const horas = tiempos.reduce((n, t) => n + t, 0) / tiempos.length / 36e5;
  return horas < 48 ? `${Math.max(1, Math.round(horas))} h` : `${(horas / 24).toFixed(1).replace('.', ',')} días`;
}
