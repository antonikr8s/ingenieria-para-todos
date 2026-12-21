import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

/** Tipos y tamaño que aceptan Sugerir y el panel */
export const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/jpg'];
export const MAX_IMAGEN_BYTES = 10 * 1024 * 1024; // 10 MB

/** Devuelve el motivo del rechazo, o '' si la imagen sirve. */
export function validarImagen(file: File): string {
  if (!TIPOS_IMAGEN.includes(file.type)) return 'Solo se permiten imágenes JPG o PNG';
  if (file.size > MAX_IMAGEN_BYTES) return 'La imagen supera el límite de 10 MB';
  return '';
}

/** Prefijo de las URL de esta cuenta de Cloudinary (las reglas de Firestore solo aceptan estas) */
export const CLOUDINARY_PREFIJO = 'https://res.cloudinary.com/aanwag7p/image/upload/';

@Injectable({
  providedIn: 'root',
})
export class CloudinaryService {
  private http = inject(HttpClient);

  // Configuración de tu cuenta de Cloudinary
  private readonly CLOUD_NAME = 'aanwag7p';
  private readonly UPLOAD_PRESET = 'ingenieria_peticion_ejercicios';
  private readonly UPLOAD_URL = `https://api.cloudinary.com/v1_1/${this.CLOUD_NAME}/image/upload`;

  /**
   * Sube una imagen a Cloudinary y devuelve la URL segura (https).
   * Si la subida falla devuelve null y quien llama no guarda nada (la foto es obligatoria).
   */
  async subirImagen(file: File): Promise<string | null> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', this.UPLOAD_PRESET);

      const respuesta: any = await firstValueFrom(
        this.http.post(this.UPLOAD_URL, formData)
      );

      const url: string | undefined = respuesta?.secure_url;
      return url?.startsWith(CLOUDINARY_PREFIJO) ? url : null;
    } catch (error) {
      console.error('⚠️ No se pudo subir la imagen a Cloudinary:', error);
      return null;
    }
  }
}