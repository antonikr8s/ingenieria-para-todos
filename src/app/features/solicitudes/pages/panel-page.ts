import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { SolicitudesService, Solicitud } from '../../../core/services/solicitudes/solicitudes.service';
import { CloudinaryService, validarImagen } from '../../../core/services/cloudinary/cloudinary.service';
import { nombreCapitulo } from '../../../core/data/capitulos';

type Filtro = 'Todas' | 'Pendiente' | 'Respondida';

@Component({
  selector: 'app-panel-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './panel-page.html',
})
export class PanelPage implements OnInit, OnDestroy {

  private solicitudesService = inject(SolicitudesService);
  private cloudinaryService = inject(CloudinaryService);

  cargando = signal(true);
  errorCarga = signal(false);
  solicitudes = signal<Solicitud[]>([]);
  filtroActivo = signal<Filtro>('Todas');
  enviandoRespuesta = signal<string | null>(null);

  // Texto de respuesta que está escribiendo el admin, por solicitud (id -> texto)
  respuestasEnEdicion = signal<Record<string, string | undefined>>({});

  // Archivo de imagen seleccionado para la respuesta, por solicitud (id -> File)
  archivosRespuesta = signal<Record<string, File | undefined>>({});
  nombresArchivosRespuesta = signal<Record<string, string | undefined>>({});

  /** Mensaje de error por solicitud (en lugar de alert) */
  errores = signal<Record<string, string | undefined>>({});

  readonly nombreCapitulo = nombreCapitulo;

  total = computed(() => this.solicitudes().length);
  totalPendientes = computed(() => this.solicitudes().filter(s => s.estado === 'Pendiente').length);
  totalRespondidas = computed(() => this.solicitudes().filter(s => s.estado === 'Respondida').length);

  solicitudesFiltradas = computed(() => {
    const filtro = this.filtroActivo();
    if (filtro === 'Todas') return this.solicitudes();
    return this.solicitudes().filter(s => s.estado === filtro);
  });

  private dejarDeEscuchar?: () => void;

  ngOnInit() {
    // En tiempo real: una solicitud nueva aparece sin recargar la página.
    this.dejarDeEscuchar = this.solicitudesService.escucharTodasLasSolicitudes(
      todas => {
        this.solicitudes.set(todas);
        this.errorCarga.set(false);
        this.cargando.set(false);
      },
      error => {
        console.error('Error al cargar las solicitudes:', error);
        this.errorCarga.set(true);
        this.cargando.set(false);
      },
    );
  }

  ngOnDestroy() {
    this.dejarDeEscuchar?.();
  }

  cambiarFiltro(filtro: Filtro) {
    this.filtroActivo.set(filtro);
  }

  private ponerError(id: string, mensaje: string | undefined) {
    this.errores.update(actual => ({ ...actual, [id]: mensaje }));
  }

  actualizarTextoRespuesta(id: string, texto: string) {
    this.respuestasEnEdicion.update(actual => ({ ...actual, [id]: texto }));
  }

  onArchivoSeleccionado(id: string, event: any) {
    const file: File = event.target.files[0];

    if (!file) {
      this.archivosRespuesta.update(actual => ({ ...actual, [id]: undefined }));
      this.nombresArchivosRespuesta.update(actual => ({ ...actual, [id]: undefined }));
      return;
    }

    const problema = validarImagen(file);
    if (problema) {
      this.ponerError(id, problema);
      this.archivosRespuesta.update(actual => ({ ...actual, [id]: undefined }));
      this.nombresArchivosRespuesta.update(actual => ({ ...actual, [id]: undefined }));
      event.target.value = '';
      return;
    }

    this.ponerError(id, undefined);
    this.archivosRespuesta.update(actual => ({ ...actual, [id]: file }));
    this.nombresArchivosRespuesta.update(actual => ({ ...actual, [id]: file.name }));
  }

  async enviarRespuesta(id: string) {
    const texto = this.respuestasEnEdicion()[id]?.trim();
    const archivo = this.archivosRespuesta()[id];

    if (!texto) return this.ponerError(id, 'Escribe una respuesta');
    if (!archivo) return this.ponerError(id, 'Adjunta la foto de la resolución');

    this.ponerError(id, undefined);
    this.enviandoRespuesta.set(id);

    try {
      // La foto es obligatoria: si no se sube, la respuesta no se guarda.
      const respuestaImagenUrl = await this.cloudinaryService.subirImagen(archivo);
      if (!respuestaImagenUrl) {
        this.ponerError(id, 'No se pudo subir la foto. Revisa tu conexión e inténtalo de nuevo');
        return;
      }

      await this.solicitudesService.responderSolicitud(id, texto, respuestaImagenUrl);
      // La lista se actualiza sola con la escucha en tiempo real.
    } catch (error) {
      console.error('Error al enviar la respuesta:', error);
      this.ponerError(id, 'No se pudo enviar la respuesta. Inténtalo de nuevo');
    } finally {
      this.enviandoRespuesta.set(null);
    }
  }
}
