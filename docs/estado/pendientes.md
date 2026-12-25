# Qué falta en Cookr

Foto a 25 de diciembre de 2026. Sacada del plan, las auditorías, el diario, el código y los logs de
GitHub Actions. Si algo de aquí choca con `plan-2026-09.md`, manda el plan.

---

## Dónde estás ahora mismo

SEG-1 está en producción: Next 15.5 y React 19, PR #60 y #61 (`117a383`). CI de `main` en verde, web
revisada a 390 y 1440 y login con Google probado con una cuenta real.

Lo siguiente es SEG-2 (Mongoose 9) y, cuando esté fusionado, SEG-3 (Zod 4). A la vez que cualquiera de los
dos puede ir la limpieza del repo. Los prompts están en `docs/estado/prompts/`.

**Puede haber varias sesiones abiertas.** Cada una va en su worktree y su rama, escribe en su propio
`por-probar-<bloque>.md` y en este fichero toca solo lo suyo. Si falta un fichero, puede haberlo movido la
limpieza: míralo en git antes de recrearlo.

366 tests del backend en 26 ficheros, 10 del Worker, 10 E2E y 43 de los hooks.

---

## Lo siguiente, en este orden

1. **SEG-2 (Mongoose 9)**, con `prompts/seg-2-mongoose-9.md`. En paralelo, si quieres, **la limpieza del
   repo**, con `prompts/limpieza-repo.md`.
2. **SEG-3 (Zod 4)**, con `prompts/seg-3-zod-4.md`, cuando SEG-2 esté en `develop`. Los PR #57, #58 y #59
   de Dependabot van detrás, con `prompts/dependabot-2026-12.md`.
3. **Fijar la versión de Node en Render.** Render usa Node 26 y el CI Node 22, así que se prueba con una
   versión y se despliega con otra. Hay que poner `NODE_VERSION=22` en las variables de Render.
   Mejor antes de desplegar SEG-2, que pide Node 20.19 o superior.
4. **Poner Upstash en Render** (`UPSTASH_REDIS_URL` con la URL REST `https://` y `UPSTASH_REDIS_TOKEN`).
   Sin eso, el tope diario de Gemini y la caché de IA se borran en cada redeploy. Es lo único que falta
   para cerrar F7. Después, las comprobaciones del apartado 6 de `pruebas-manuales.md`.
5. **Probar el límite de login con dos redes de verdad** (móvil con datos y wifi). Desde un solo
   ordenador no se puede.
6. **Cambiar la contraseña de la cuenta de pruebas del seed en Atlas.** Está publicada en el repo y
   sigue entrando en producción.

---

## Todo lo que falta, bloque a bloque

### Hecho

| Bloque | Qué era |
|---|---|
| F0 | Correo: se queda con Gmail, Outlook/Hotmail puede no recibir. Asumido |
| F6 | Seguridad: login de Google verificado, proxy cerrado, búsqueda escapada, errores 404/500 |
| F7.1 a F7.5 | Índices, feed ordenado en Mongo, likes atómicos, imágenes en Cloudinary, comentarios aparte |
| F8.1 | Todas las rutas con cuerpo pasan por `validarBody`; ningún controlador importa Zod (en `develop`, #53) |
| F8.2 | Un alérgeno fuera de los 14 da 400 en el perfil y en las preferencias (en `develop`, #53) |
| F8.3 | Los dos `.env.example` cuadran con el código, probado en un clon limpio (en `develop`, #53) |
| F8.4 | El detalle de receta es público, ADR 0001, `/completar-perfil` en el `matcher` (en `develop`, #53) |
| F9.2 | Tests barrera: `validarBody` en toda ruta con cuerpo, nadie fuera de `repositories/` importa modelos, variables de entorno en su plantilla y los 14 alérgenos iguales en cuatro sitios |
| F9.3 | El Worker entra en el CI (en `main`, #52) |
| F10.2, F10.5 | Índice de `docs/` y ordenar lo que estaba fuera de git |
| F10.3 | Contrato de la API en `referencia/api.md`: 40 endpoints, con un test que lo compara con los routers |
| F10.4 | Fichas de decisiones 0002 a 0007. Las de F15 y F12.1 esperan a que esas decisiones se tomen |
| Login y `callbackUrl` | Tras entrar se vuelve a la página de la que se venía, con credenciales, con Google y pasando por `/completar-perfil`. Solo rutas internas |
| Seguir | `POST /api/usuarios/:id/seguir` tiene tests propios. Dos llamadas a la vez daban 500 y podían dejar la relación a medias; ahora es atómico |
| B7, B8 | Límite de login por IP real y restos menores |
| UI | UI-001 a UI-010, UI-012 a UI-014 y UI-016. UI-011, las rejillas |
| F11 | Hooks, agentes y skills (`referencia/herramientas.md`) |
| SEG-1 | Next 15.5 y React 19 en el frontend (en `main`, #61) |
| Alergias en Atlas | `normalizar:alergias` comprobado: 0 cambios de 13 perfiles |

### A medias

| Bloque | Qué falta exactamente |
|---|---|
| F7.6 | Las variables de Upstash en Render (ver arriba) |
| F8.2 en Atlas | La normalización está hecha: 0 cambios de 13 perfiles. Falta el `enum` en `usuarioMongo.ts`, que no se puso mientras pudiera haber datos viejos |
| F9.1 · Tests del dominio | Medido el 4/10: 72,01 % de sentencias y ningún controlador por debajo del 40 % (el más bajo, `subidasController`, 42,85 %). Las cifras del criterio se cumplen, pero la despensa (`despensaRepository`, 20 %) y el chat (`chatService`, 46,91 %) siguen casi sin tests. Falta decidir si se cierra con las cifras o con las cuatro reglas cubiertas; el desglose está en el plan |
| Registro y `callbackUrl` | El destino sobrevive al login, pero no al registro con correo: el enlace «Regístrate gratis» del login no lo arrastra y el correo de verificación tampoco. Quien se registra desde una receta acaba en `/home` |
| E2E del registro en local | `flujoPrincipal.spec.ts` agota sus 5 s por paso mientras `next dev` compila en frío. No se ha tocado; pasa con el servidor caliente, y en el CI va con `next build` y reintentos |
| Pruebas manuales | 42 casillas sin marcar en `pruebas-manuales.md`, entre ellas el correo a Outlook |
| `REVISION_DESPLIEGUE.md` | El checklist sigue sin marcar, salvo la parte del proxy |

### Sin empezar

| Bloque | Qué es | Coste estimado |
|---|---|---|
| F13 | Respuestas del chat en streaming (SSE). No hay nada en el código | 2 días |
| F14 | Despensa con unidades normalizadas y "he cocinado esta receta". **Tapona casi todo F12** | 2,5 días |
| F15 | Búsqueda que perdone tildes y erratas | 1,5 días |
| F12 | Producto: planificador, lista de la compra, modo cocina, importar recetas... | ~12 días las dos primeras tandas |
| PWA | Instalar Cookr como app (`pwa.md`) | diseñado, sin hacer |
| Eventos | Eventos semanales de verdad (`eventos.md`) | diseñado, sin hacer |
| SEG-2 | Mongoose 9 (`auditoria-2026-12.md`). **Va antes que lo demás** | 1 día |
| SEG-3 | Zod 4 en el backend, detrás de SEG-2 | 1 día |
| Limpieza | Ficheros obsoletos o mal colocados (`prompts/limpieza-repo.md`) | medio día |
| UI | UI-011 (barra lateral en tablet), UI-015, UI-017, UI-018 (testimonios inventados) y UI-019 | |

Restos pequeños que siguen ahí: las fotos huérfanas de Cloudinary de antes de REV-005, que hay que
borrar a mano. Los `console.log` de `backend/src` son 142, pero 139 están en `src/scripts/`, donde son
la salida del script y deben quedarse; fuera de ahí solo quedan 3.

Para arrancar un clon limpio no basta con copiar las plantillas: el `MONGODB_URI` de ejemplo no existe
y el backend muere con `querySrv EBADNAME`. Con `MONGODB_URI` y `JWT_SECRET` rellenos arranca, pero sin
Mailjet no sale el correo de verificación, y la cuenta hay que verificarla a mano en la base.

---

## Qué dicen los logs de GitHub

Mirados el 25 de diciembre. El run de `main` con SEG-1 (`51831213608`) y el de `develop` (`51791705288`) salieron
**en verde**, con el deploy incluido en el de `main`.

`npm audit` es informativo: el job sale en verde aunque liste avisos. En el backend son 22, de los que 4
llegan a producción. Se van con SEG-2, SEG-3 y un `npm audit fix` para `qs`.

Avisos que no rompen nada pero conviene mirar algún día:

- `actions/cache@v4` va sobre un Node que GitHub ya da por obsoleto. Lo sube el PR #57 de Dependabot.
- `npm install` avisa de paquetes viejos que vienen de dependencias de otras: `glob@7`, `glob@10`,
  `inflight` y `rimraf@2/3`. Los `workbox-*` se fueron con `next-pwa`. No son tuyos directamente;
  se van al actualizar lo que los arrastra.
- Avisos de Node sobre `punycode` y `url.parse()`: vienen de las herramientas, no del código de Cookr.

---

## Si solo tienes una tarde

`NODE_VERSION` y Upstash en Render: con lo segundo F7 queda cerrado del todo. Si sobra rato, SEG-2. Lo
siguiente gordo después de SEG-3 es F14, que es lo que desbloquea el producto.
