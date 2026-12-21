import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import { Auth } from '../../../core/services/auth/auth';
import { SolicitudesService } from '../../../core/services/solicitudes/solicitudes.service';
import { CloudinaryService, validarImagen } from '../../../core/services/cloudinary/cloudinary.service';
import { CAPITULOS, CAPITULO_NO_SEGURO } from '../../../core/data/capitulos';
import { Banner } from '../../../shared/components/banner/banner';
import { Icono } from '../../../shared/components/icono/icono';
import { Ilustracion } from '../../../shared/components/ilustracion/ilustracion';

@Component({
  selector: 'app-sugerir-ejercicio-page',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule, RouterLink, Banner, Icono, Ilustracion],
  templateUrl: './sugerir-ejercicio-page.html',
})
export class SugerirEjercicioPage implements OnInit, OnDestroy {

  private fb = inject(FormBuilder);
  private authService = inject(Auth);
  private solicitudesService = inject(SolicitudesService);
  private cloudinaryService = inject(CloudinaryService);

  /** Capítulos que se pueden elegir (los que ya tienen contenido) */
  readonly capitulos = CAPITULOS.filter(c => c.disponible);
  readonly capituloNoSeguro = CAPITULO_NO_SEGURO;

  // Estados de la interfaz
  enviando = signal(false);
  /** Tras enviar se muestra la pantalla de confirmación en lugar del formulario */
  enviada = signal(false);
  errorFoto = signal(false);
  /** Motivo por el que se rechazó el archivo elegido (tipo o tamaño) */
  errorArchivo = signal('');

  // Estados para validación de días
  verificandoDisponibilidad = signal(true);
  puedeSugerir = signal(false);
  errorDisponibilidad = signal(false);
  errorEnvio = signal('');
  diasRestantes = signal(0);
  fechaDisponible = signal<Date | null>(null);

  // Archivo adjunto
  archivoSeleccionado: File | null = null;


  // Definición del formulario con validaciones
  sugerenciaForm = this.fb.nonNullable.group({

    nombre: [
      '',
      [
        Validators.required,
        Validators.minLength(3)
      ]
    ],

    correo: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    capitulo: [
      '1',
      Validators.required
    ],

    descripcion: [
      '',
      [
        Validators.required,
        Validators.minLength(10)
      ]
    ]

  });

  // Referencias para usar los campos directamente en el HTML
  get nombre() {
    return this.sugerenciaForm.controls.nombre;
  }

  get correo() {
    return this.sugerenciaForm.controls.correo;
  }

  get descripcion() {
    return this.sugerenciaForm.controls.descripcion;
  }


  // Nombre del archivo seleccionado
  imagenNombre = signal('');
  /** Vista previa de la foto elegida (URL local del navegador) */
  vistaPrevia = signal('');
  /** Nombre de la cuenta; si existe, el campo Nombre queda bloqueado. */
  nombreCuenta = signal('');


  async ngOnInit() {
    try {
      const user = this.authService.currentUser();

      if (user?.uid) {
        // Nombre y correo vienen de la cuenta verificada: se muestran bloqueados.
        this.nombreCuenta.set(user.displayName?.trim() ?? '');
        this.sugerenciaForm.patchValue({
          correo: user.email ?? '',
          ...(this.nombreCuenta() ? { nombre: this.nombreCuenta() } : {}),
        });

        const disponibilidad = await this.solicitudesService.verificarDisponibilidad(user.uid);
        this.puedeSugerir.set(disponibilidad.puede);
        this.diasRestantes.set(disponibilidad.diasRestantes);
        this.fechaDisponible.set(disponibilidad.fechaDisponible ?? null);
      }
    } catch (error) {
      console.error('🔥 Error de Firestore (probablemente falta un Índice):', error);
      this.errorDisponibilidad.set(true);
      this.puedeSugerir.set(false);
    } finally {
      this.verificandoDisponibilidad.set(false);
    }
  }


  // Captura la imagen seleccionada
  onFileSelected(event: any) {
    const file: File = event.target.files[0];

    // Sin archivo nuevo (se canceló el cuadro): se mantiene la foto anterior
    if (!file) return;

    const problema = validarImagen(file);
    if (problema) {
      this.errorArchivo.set(problema);
      event.target.value = '';
      return;
    }

    this.errorArchivo.set('');
    this.archivoSeleccionado = file;
    this.imagenNombre.set(file.name);
    this.ponerVistaPrevia(URL.createObjectURL(file));
    this.errorFoto.set(false);
    event.target.value = '';
  }

  quitarFoto() {
    this.archivoSeleccionado = null;
    this.imagenNombre.set('');
    this.ponerVistaPrevia('');
  }

  private ponerVistaPrevia(url: string) {
    if (this.vistaPrevia()) URL.revokeObjectURL(this.vistaPrevia());
    this.vistaPrevia.set(url);
  }

  ngOnDestroy() {
    this.ponerVistaPrevia('');
  }


  async enviarSugerencia() {

    // Validar formulario


    if (this.sugerenciaForm.invalid) {
      this.sugerenciaForm.markAllAsTouched();
      return;
    }

    if (!this.archivoSeleccionado) {
      this.errorFoto.set(true);
      return;
    }

    this.errorFoto.set(false);

    const user = this.authService.currentUser();
    if (!user) return;

    this.enviando.set(true);
    this.errorEnvio.set('');

    try {

      // La foto es obligatoria: si no se sube a Cloudinary, la solicitud no se guarda.
      const imagenUrl = await this.cloudinaryService.subirImagen(this.archivoSeleccionado);
      if (!imagenUrl) {
        throw new Error('No se pudo cargar la imagen.');
      }

      const datosSolicitud = {
        uid_estudiante: user.uid,
        correo_estudiante: user.email || this.sugerenciaForm.value.correo!,
        nombre_estudiante: this.sugerenciaForm.value.nombre!,
        capitulo: this.sugerenciaForm.value.capitulo!,
        descripcion: this.sugerenciaForm.value.descripcion!,
        imagen_url: imagenUrl
      };

      await this.solicitudesService.crearSolicitud(datosSolicitud);

      // Cambiamos los estados para bloquear nuevas sugerencias
      this.puedeSugerir.set(false);
      this.diasRestantes.set(14);

      // NUEVO: Calculamos y guardamos la fecha exacta a 14 días desde este momento
      const proximaFecha = new Date();
      proximaFecha.setDate(proximaFecha.getDate() + 14);
      this.fechaDisponible.set(proximaFecha);

      this.enviando.set(false);
      this.enviada.set(true);

      // Limpieza del formulario
      this.sugerenciaForm.reset({
        capitulo: '1',
        correo: user.email || '',
        nombre: this.nombreCuenta()
      });

      this.quitarFoto();
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });

    } catch (error) {
      console.error('Error al enviar la sugerencia:', error);
      if (error instanceof Error && error.message === 'REQUEST_COOLDOWN') {
        const fecha = (error as Error & { fechaDisponible?: Date }).fechaDisponible;
        this.puedeSugerir.set(false);
        this.fechaDisponible.set(fecha ?? null);
        this.errorEnvio.set('Ya enviaste una solicitud hace menos de 14 días. Revisa la fecha de tu próxima solicitud');
      } else {
        this.errorEnvio.set(error instanceof Error && error.message === 'No se pudo cargar la imagen.'
          ? 'No se pudo subir la foto. Revisa tu conexión e inténtalo de nuevo'
          : 'No se pudo guardar tu solicitud. Inténtalo de nuevo');
      }
      this.enviando.set(false);
    }

  }

}
