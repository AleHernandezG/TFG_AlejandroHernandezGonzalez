# Sistema de diseño de Cookr

Lo mínimo para que una pantalla nueva parezca de Cookr y no de una plantilla. Los valores viven en
`frontend/src/app/globals.css`; aquí está cuándo usar cada uno. Si discrepan, manda el CSS.

## Color

La paleta es cálida y la foto pone el resto. El naranja tostado señala una acción o un estado activo, y
si aparece en todas partes deja de señalar.

| Token | Para qué |
|---|---|
| `--background`, `--foreground` | Fondo y texto. Ninguno es gris puro: los dos tiran a cálido |
| `--brand` | Fondo del botón principal y de lo seleccionado |
| `--brand-texto` | Naranja para texto y enlaces. `--brand` sobre fondo claro no llega a AA (UI-006) |
| `--brand-subtle`, `--brand-muted` | Chips, avisos y números de paso |
| `--warm-bg`, `--warm-bg-accent` | Bloques secundarios |
| `--muted-foreground` | Metadatos: tiempo, dificultad, autor |
| `--destructive` | Borrar y errores. Nada más |

En Tailwind 4 se escriben `bg-(--warm-bg)`. No metas un hexadecimal suelto en un componente.

## Tipografía

Geist en toda la aplicación, servida desde `app/fonts/`. La jerarquía sale del tamaño y del peso, no de
añadir familias.

| Uso | Tamaño |
|---|---|
| Título de pantalla | 24 a 30 px, negrita |
| Título de sección | 20 px, negrita |
| Texto | 16 px |
| Metadatos | 14 px. 12 px solo para un dato suelto |
| Paso en modo cocina | 24 px en móvil, más en pantallas anchas |

Todo en minúscula de frase: «Crear receta», no «Crear Receta» ni «CREAR RECETA».

## Tamaños y rejilla

- Lo que se pulsa mide al menos 44 × 44 px. En modo cocina, 48 o más: se toca con las manos mojadas.
- Se diseña a 390 y a 768 antes que a 1440. En `md` el feed y la despensa van a dos columnas, y Discover
  y la colección a tres.
- Un solo árbol con clases por punto de corte. Dos árboles duplican el DOM y los `id` (UI-005).
- Radio grande en fotos y tarjetas, píldora en botones y chips. No se mezclan en la misma pieza.

## Los estados que tiene toda pantalla

| Estado | Qué enseña |
|---|---|
| Cargando | Un esqueleto con la forma de lo que viene |
| Vacío | Qué falta y un botón al camino natural |
| Sin resultados | Los filtros puestos y un botón para quitarlos |
| Error | Qué ha fallado, en una frase, y «Reintentar» |
| Sin sesión | El contenido, si es público. La acción manda al login con `useAccionConSesion()` |

Una rejilla en blanco no es un estado. Si algo se oculta sin que la persona lo haya pedido, se dice: es lo
que hace «Ocultamos las recetas con lácteos, según tu perfil».

## Texto

- El botón dice lo que pasa al pulsarlo: «Cocinar», «Quitar búsqueda y filtros». «Aceptar» y «Más
  información» no dicen nada.
- El error dice cómo salir. «Algo ha ido mal» no ayuda a nadie.
- Español de aquí, de tú y sin exclamaciones.

## Lo que delata una plantilla

Si una pantalla nueva tiene dos o más de estas cosas, se rehace. Parte de la lista sale de contrastar
[impeccable](https://github.com/pbakaus/impeccable) y [hallmark](https://github.com/nutlope/hallmark) con
lo que ya había en Cookr.

- Degradado morado o azul, o texto relleno con degradado.
- Tres tarjetas iguales en fila: icono en círculo, titular y dos líneas.
- Un rótulo en mayúsculas diminutas encima de cada título.
- Tarjetas dentro de tarjetas, o sombra y borde a la vez en todo.
- Emojis haciendo de iconos.
- Todo entra con el mismo desvanecido hacia arriba al hacer scroll.
- Cifras, reseñas o personas inventadas. Es lo más grave: aquí ya hubo un evento falso (UI-016) y siguen
  los testimonios de la portada (UI-018).
- Titulares que valdrían para cualquier producto: «Transforma tu forma de cocinar».

## Movimiento

Solo para explicar un cambio: abrir, cerrar, marcar. Por debajo de 250 ms y respetando
`prefers-reduced-motion`. Si al quitar la animación no se pierde nada, se quita.
