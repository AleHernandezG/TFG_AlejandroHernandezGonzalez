# Auditoría de la web · 25 de diciembre de 2026

Continúa `auditoria-2026-09.md` y `revision-ui-2026-09.md`, que no se repiten. Mirado en local, con un build
de producción y Mongo efímero. No se ha entrado en producción.

## Seguridad

Lo más urgente de todo el plan. `npm audit fix` ya se pasó y lo que queda pide un salto de versión mayor.

| Id | Paquete | Gravedad | Aviso | Arreglo | Estado |
|---|---|---|---|---|---|
| SEG-1 | `next` 14.2.35 | crítica | Ejecución de código sin autenticar en la optimización de imágenes: [GHSA-2xp9-vwfh-vxw4](https://github.com/advisories/GHSA-2xp9-vwfh-vxw4) y [GHSA-2464-fhr4-w9xw](https://github.com/advisories/GHSA-2464-fhr4-w9xw) | Next 15.5.28 o posterior. La 14 no tiene parche | hecho con la 15.5.31, en producción (#60 y #61) |
| SEG-2 | `mongodb`, vía `mongoose` 8 | crítica | [GHSA-qmhq-mh7j-xr7c](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c) y [GHSA-77w5-j825-v4qm](https://github.com/advisories/GHSA-77w5-j825-v4qm) | Mongoose 9, que trae el driver 7.9. El arreglo está en la 7.8.0 | hecho con la 9.13.6 y el driver 7.9.1, en `chore/mongoose-9`, sin fusionar |
| SEG-3 | `zod` 3 en el backend | alta | [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) | Zod 4.6.6 o posterior. El frontend ya la usa | abierto, prompt en `prompts/seg-3-zod-4.md` |

Las dos rompían cosas si solo se subía el número:

- **SEG-2.** Mongoose 9 rechaza por defecto los updates con pipeline, y son los tres que hacen atómicos me
  gusta, guardar y seguir. Resuelto con `updatePipeline: true` en cada uno.
- **SEG-3.** Zod 4 rellena los `.default()` dentro de `.partial()`. Comprobado: editar solo el título de una
  receta mandaría `alergenos: []` y `dietas: []`, y se perderían los alérgenos puestos a mano que el detector
  no saca de los ingredientes.

El aviso crítico de `mongodb` solo afecta a conexiones `mongodb+srv://` y exige controlar el DNS. El alto,
solo si se usa `timeoutMS`, que no aparece en `backend/src`.

Cookr usa `next/image` en 23 ficheros y las imágenes de las recetas las suben los usuarios, así que SEG-1 no
es teórico. En Vercel la optimización la hace su propia infraestructura y puede que el riesgo sea menor, pero
**no está comprobado**.

El historial de git está limpio: gitleaks 8.30.1 sobre 162 commits, cero hallazgos. Eso no cubre la
contraseña de la cuenta de pruebas del seed, que está publicada y no tiene forma de clave. Sigue en
`pendientes.md`.

## Lo que se ha mejorado

| Qué | Antes | Ahora |
|---|---|---|
| Modo cocina | Un botón que leía los pasos en voz alta dentro de la receta | Pantalla completa, un paso cada vez en grande, ingredientes a las porciones elegidas, voz opcional, flechas del teclado y pantalla encendida |
| Cantidades | «0.5», «0.3», «1.5» | «½», «⅓», «1,5» y «al gusto» |
| Filtros (UI-014) | Al cerrar el panel no se veía qué estaba puesto | Chips quitables, «Limpiar todo» y aviso de lo que oculta el perfil |
| Estados vacíos (UI-013) | Texto sin salida, o una rejilla en blanco en Discover | Botón al siguiente paso y «Reintentar» si falla la carga |
| Tablet (UI-011) | El móvil estirado | Dos y tres columnas desde 768 px |
| Dependencias | `next-pwa` instalada y sin usar | Fuera, con todo lo que arrastraba |

## Lo que queda en la interfaz

| Id | Qué | Coste |
|---|---|---|
| UI-011 | La barra lateral sigue apareciendo a 1024 px. En tablet se mantiene la barra inferior | 1 h |
| UI-015 | La búsqueda no perdona una tilde. Es F15 | 1,5 días |
| UI-017 | Dos vocabularios de dificultad | 1 h |
| UI-018 | **Los testimonios de la portada son inventados.** `testimoniosLanding`, en `features/landing/data/datosLanding.ts`, firma opiniones con nombre y cinco corazones. Es el mismo problema que UI-016, y peor, porque se presentan como usuarios reales. Propuesta: quitar el bloque y poner recetas publicadas de verdad | 1 h |
| UI-019 | En Discover a 390 px, «Mejor valorados» y «Especiales evento» se parten en dos líneas y el texto del buscador se corta | 30 min |

## Qué hacen los demás

Comparado con lo que cuentan [CookLang](https://cooklang.org/blog/48-best-recipe-management-software/),
[su comparativa con Paprika y Mealie](https://cooklang.org/blog/09-cooklang-vs-paprika-vs-mealie/) y
[Grate](https://grate-six.vercel.app/blog/best-recipe-app). Las dos fuentes venden producto propio: sirven
para ver qué funciones se dan por hechas, no para decidir cuál es mejor.

| Función | Quién la tiene | Cookr |
|---|---|---|
| Importar una receta desde una URL | Paprika, Mealie, Samsung Food, ReciMe | No. Es lo que más se echa en falta y vive en F12 |
| Planificador y lista de la compra | Paprika, Mealie, Samsung Food | No. F12.4 |
| Modo cocina con pantalla encendida | Paprika y casi todas las webs grandes | Sí, desde hoy |
| Temporizadores en los pasos | Paprika | No. Es lo que falta de F12.5 |
| Comunidad | Cookpad, Samsung Food | Sí |
| Alérgenos del perfil aplicados siempre | No lo he visto anunciado en ninguna de estas | Sí. Es lo que distingue a Cookr y casi no se cuenta en la portada |

Para el modo cocina: [Betty Crocker](https://web.dev/case-studies/betty-crocker) midió que mantener la
pantalla encendida alarga la visita y sube la intención de compra, y [Modus
Create](https://moduscreate.com/blog/the-user-experience-on-recipe-sites-is-broken) repasa los fallos
habituales de las webs de recetas.

## Orden recomendado

1. ~~SEG-1~~, hecho.
2. SEG-2 y luego SEG-3, seguidas y en PR separados. Los 366 tests del backend cubren buena parte.
3. UI-018, que es una hora y es contenido falso.
4. Temporizadores en el modo cocina, que cierra F12.5.
5. F14 y, detrás, importar por URL y el planificador.
