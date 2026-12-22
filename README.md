# Ingeniería para Todos

## Plataforma web para aprender Álgebra Lineal, hecha con Angular, Firebase y TailwindCSS

🔗 **Demo en producción:** [ingenieria-para-todos.vercel.app](https://ingenieria-para-todos.vercel.app)

![Logo UPS](assets/00-ups-icc.png)

<div align="center">
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/angular/angular-original.svg" width="80" alt="Angular Logo">
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg" width="80" alt="TailwindCSS Logo">
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg" width="80" alt="Firebase Logo">
</div>

---

## Proyecto Final

### Autor

**Carlos Antonio Gordillo Tenemaza**
* 📧 Correo: [antoniogordillo1808@gmail.com](mailto:antoniogordillo1808@gmail.com)
* 💻 GitHub: [antonikr8s](https://github.com/antonikr8s)
* 💼 LinkedIn: [Carlos Antonio Gordillo Tenemaza](https://linkedin.com/in/carlos-antonio-gordillo-tenemaza-828540281/)

---

## Descripción

Plataforma educativa para estudiar Álgebra Lineal con el libro de David C. Lay como base. Reúne la teoría y los ejemplos de cada subtema, una calculadora de matrices que muestra cada paso y un canal para enviar ejercicios al tutor y recibir la resolución.

| Usuario | Qué puede hacer |
| --- | --- |
| **Visitante** | Leer el temario, abrir los materiales y usar la calculadora |
| **Estudiante** | Lo anterior, más enviar un ejercicio con foto cada 14 días y consultar las respuestas |
| **Tutor** | Responder solicitudes y editar el contenido del curso desde la página |

---

## Stack Tecnológico

| Tecnología | Rol en el proyecto |
| --- | --- |
| **Angular 21** | Aplicación de una sola página (SPA): standalone components, signals, guards y carga diferida por ruta |
| **TailwindCSS 4 y DaisyUI 5** | Diseño de la interfaz y adaptación a celular |
| **Firebase Auth** | Acceso con Google, Microsoft o correo y contraseña verificados |
| **Cloud Firestore** | Contenido de los capítulos y solicitudes, con reglas de seguridad y avisos en tiempo real |
| **Cloudinary** | Fotos de los ejercicios y de las resoluciones |
| **KaTeX** | Fórmulas y matrices |
| **Vercel** | Hosting, despliegue desde GitHub y función `api/auth-email` para los correos |
| **Nodemailer y Gmail** | Envío de los correos de verificación y de cambio de contraseña |
| **Google Drive y YouTube** | PDF y videos del curso, enlazados desde cada capítulo |
| **Vitest** | Pruebas automáticas |

---

## Funcionalidades

### Temario (`/capitulo/:id`)
* Teoría, ejemplos y problemas de práctica escritos en LaTeX, con etiquetas de Definición, Teorema y Ejemplo.
* Índice que marca el subtema que se está leyendo.
* En cada subtema, botones para el PDF de ejercicios, el video y la herramienta de la calculadora. Solo aparecen si hay un enlace.
* Diapositivas y solucionario por capítulo, reunidos también en «Materiales del curso».
* El capítulo 1 ya tiene teoría en ocho de sus nueve subtemas. Los capítulos 2 y 3 tienen su índice y el 4 figura como «Próximamente».

### Calculadora de matrices (`/calculadora`)
* 18 herramientas ordenadas por capítulo, con cada operación por filas explicada.
* Fracciones exactas, sin errores de redondeo.
* Todo se calcula en el navegador, sin cuenta y sin servidor.

| Capítulo | Herramientas |
| --- | --- |
| 1. Ecuaciones Lineales | Resolver sistema, forma escalonada, combinación lineal, producto Ax, independencia lineal, transformación lineal |
| 2. Álgebra de Matrices | Operaciones, inversa, ¿es invertible?, factorización LU |
| 3. Determinantes | Determinante, regla de Cramer, inversa por la adjunta, área y volumen |
| 4. Espacios Vectoriales | Col A, Fila A y Nul A, base y dimensión, coordenadas, cambio de base |

### Solicitudes del estudiante (`/sugerir-ejercicio` y `/mis-solicitudes`)
* Formulario con capítulo, detalles y foto obligatoria del ejercicio.
* Una solicitud cada 14 días. La página muestra la fecha y la hora en que se habilita la siguiente.
* Historial con el estado (Pendiente o Respondida) y aviso cuando el tutor responde.
* Cada solicitud se abre en su propia hoja, lista para imprimir o guardar en PDF.

### Panel del tutor (`/panel`)
* Resumen de solicitudes, pendientes y tiempo medio de respuesta.
* Respuesta con texto, foto obligatoria y, si la hay, enlace a un video.
* **Contenido del curso** (`/panel/contenido`): muestra qué le falta a cada subtema y permite editar teoría, PDF y video con vista previa, además de las diapositivas y el solucionario de cada capítulo. No hace falta tocar el código.

### Cuenta
* Menú con el correo de la sesión y «Cambiar contraseña», que envía un enlace a ese correo.
* Quien entra con Google o Microsoft usa la contraseña de ese servicio.

### Seguridad
* Guards de ruta: `authGuard` (sesión con correo verificado), `guestGuard` (visitantes) y `adminGuard` (tutor).
* Las reglas de Firestore (`firestore.rules`) son las que protegen los datos: cada estudiante lee solo sus solicitudes, el límite de 14 días se comprueba en el servidor y solo el tutor responde o edita el contenido.
* La clave de la cuenta de servicio vive en las variables de entorno de Vercel, fuera del repositorio.

---

## Arquitectura del Sistema

El navegador carga la SPA desde Vercel y habla directamente con Firebase y Cloudinary. El único código de servidor propio es la función que envía los correos.

![Arquitectura de Ingeniería para Todos](./assets/arquitectura-sistema.png)

El mismo esquema, en texto:

```mermaid
flowchart LR
    U["Estudiante y visitante"] --> SPA
    T["Tutor"] --> SPA

    subgraph Vercel
        SPA["SPA en Angular 21<br/>Tailwind · DaisyUI · KaTeX<br/>Calculadora de matrices"]
        API["Función api/auth-email"]
    end

    subgraph Firebase
        AUTH["Auth<br/>Google · Microsoft · correo"]
        DB[("Cloud Firestore<br/>capítulos · solicitudes<br/>reglas de seguridad")]
    end

    SPA -->|"inicio de sesión"| AUTH
    SPA <-->|"contenido y avisos en tiempo real"| DB
    SPA -->|"sube fotos"| CL["Cloudinary"]
    SPA -->|"pide un correo"| API
    API -->|"genera el enlace"| AUTH
    API -->|"límite de envíos"| DB
    API -->|"envía"| GM["Gmail"]
    SPA -.->|"enlaces"| EXT["Google Drive y YouTube"]
    GH["GitHub · rama main"] -->|"despliegue automático"| Vercel
```

### Colecciones de Firestore

| Colección | Contenido | Quién escribe |
| --- | --- | --- |
| `capitulos` | Título, subtemas (teoría, video, PDF), diapositivas y solucionario | Tutor |
| `peticiones` | Solicitud del estudiante y respuesta del tutor | Estudiante al crear, tutor al responder |
| `limitesSolicitudes` | Fecha de la última solicitud de cada estudiante | Estudiante, junto con su solicitud |
| `mailThrottle` | Control de envíos de correo | Función de Vercel |

### Estructura del código

```text
api/                  Función de Vercel para los correos
contenido/            Copia de respaldo del temario
scripts/              Respaldo del temario y rol de tutor
firestore.rules       Reglas de seguridad
src/app/
  components/         Barra superior, menú lateral y pie de página
  core/               Servicios, guards y datos del curso
  features/
    auth/             Acceso, registro y verificación
    home/             Inicio y capítulos
    calculadora/      Motor de cálculo y páginas de las herramientas
    solicitudes/      Estudiante, panel del tutor y edición de contenido
  shared/             Componentes comunes y pipe de fórmulas
```

---

## Capturas de Pantalla

### Inicio
Temario en cuatro capítulos y acceso a los recursos del curso.
![Inicio](./assets/01-inicio.png)

### Capítulo
Teoría y ejemplos con fórmulas, e índice del capítulo a la derecha.
![Capítulo 1](./assets/02-capitulo.png)

### Calculadora de matrices
Herramientas ordenadas por capítulo y sección del libro.
![Calculadora de matrices](./assets/03-calculadora.png)

Resolución de un sistema con cada operación por filas.
![Paso a paso de un sistema](./assets/04-calculadora-pasos.png)

### Acceso y registro
Correo y contraseña, Google o Microsoft. El registro pide verificar el correo.

| Iniciar sesión | Crear cuenta |
| --- | --- |
| ![Iniciar sesión](./assets/05-iniciar-sesion.png) | ![Crear cuenta](./assets/06-registro.png) |

### Versión móvil
<img src="./assets/07-movil.png" width="280" alt="Capítulo en un celular">

### Recorrido de una solicitud

**1. El estudiante inicia sesión** y ve su actividad.
![Inicio del estudiante](./assets/08-inicio-estudiante.png)

**2. Envía un ejercicio** con el capítulo, los detalles y una foto.
![Sugerir ejercicio](./assets/09-sugerir-ejercicio.png)

**3. Recibe la confirmación** y la fecha en que podrá enviar otro.
![Solicitud enviada](./assets/10-solicitud-enviada.png)

**4. El tutor la ve en su panel** como pendiente.
![Panel del tutor](./assets/11-panel-tutor.png)

**5. Responde** con texto y la foto de la resolución.
![Responder una solicitud](./assets/12-responder-solicitud.png)

**6. El estudiante recibe la respuesta** en «Mis solicitudes».
![Mis solicitudes](./assets/13-mis-solicitudes.png)

**7. Abre la hoja completa** para imprimirla o guardarla en PDF.
![Hoja de la solicitud](./assets/14-ver-solicitud.png)

### Gestión del contenido
Estado de cada subtema, con las diapositivas y el solucionario del capítulo.
![Contenido del curso](./assets/15-contenido.png)

Edición de un subtema con vista previa de las fórmulas.
![Editar subtema](./assets/16-editar-subtema.png)

### Despliegue en Vercel
![Despliegue en Vercel](./assets/17-vercel.png)

---

## Instalación Local

**Requisitos:** Node.js 24, un proyecto de Firebase (Auth y Firestore) y una cuenta de Cloudinary con un upload preset *unsigned*.

```bash
git clone https://github.com/antonikr8s/ingenieria-para-todos
cd ingenieria-para-todos
npm install --legacy-peer-deps
npm start
```

La página queda en `http://localhost:4200/`. La opción `--legacy-peer-deps` hace falta porque `@angular/fire` 20 todavía no declara compatibilidad con Angular 21.

Para usar tu propio proyecto cambia:
* Las credenciales de Firebase en `src/app/app.config.ts`.
* `CLOUD_NAME` y `UPLOAD_PRESET` en `src/app/core/services/cloudinary/cloudinary.service.ts`.
* El correo del tutor en `src/app/core/auth/admin-access.ts`.
* El correo del tutor y la cuenta de Cloudinary en `firestore.rules`.

### Comandos

| Comando | Para qué sirve |
| --- | --- |
| `npm start` | Servidor local |
| `npm run build` | Compilar para producción |
| `npm test -- --watch=false` | Pruebas de la aplicación |
| `npm run test:scripts` | Pruebas de los scripts |
| `npm run contenido:exportar -- --reemplazar` | Copiar la teoría y los enlaces de los subtemas de Firestore a `contenido/` |
| `npm run tutor -- ver correo@ejemplo.com` | Consultar si una cuenta es tutor |
| `npm run usuario:prueba -- crear correo@ejemplo.com "Nombre Apellido"` | Crear un estudiante de prueba con el correo ya verificado |

---

## Despliegue

Cada cambio en `main` se publica solo en **Vercel**, y cada pull request genera una vista previa.

* **Framework Preset:** Angular
* **Output Directory:** `dist/ingenieria-para-todos/browser`
* **Install Command:** `npm install --legacy-peer-deps`
* **Node.js:** 24.x
* **Variables de entorno:** `FIREBASE_SERVICE_ACCOUNT`, `GMAIL_USER`, `GMAIL_APP_PASSWORD` y `APP_URL` (opcional)

Dos pasos se hacen aparte, en la consola de Firebase:
* Agregar el dominio de Vercel en **Authentication → Settings → Authorized domains**. Sin él, el acceso falla con `auth/unauthorized-domain`.
* Publicar `firestore.rules` cada vez que cambie.

---

## Próximos Pasos

* Terminar el capítulo 1, escribir la teoría de los capítulos 2 y 3 y publicar el capítulo 4.
* Grabar los videos de cada subtema.
* Subir las diapositivas, los solucionarios y los ejercicios que faltan.
* Avisar por correo al estudiante cuando el tutor responde.
