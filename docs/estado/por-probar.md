# Por probar · cierre de SEG-1 · 25 de diciembre de 2026

Rama `docs/cierre-seg-1`. Solo documentación y una línea de la skill `cookr-interfaz`: no cambia la web. Lo de
la sesión anterior está en git: `git show 87424c0:docs/estado/por-probar.md`.

## Lo que tienes que mirar tú

1. **En producción, con tu cuenta:** publicar una receta con foto, cambiar el avatar y pedirle algo al chat.
   Es lo único de SEG-1 que no se ha probado allí.
2. **En Render:** `NODE_VERSION=22` y las dos variables de Upstash.

## Visto y no tocado

- `qs` y `minimatch` en el backend y `brace-expansion` en el frontend tienen avisos que se van con
  `npm audit fix`, sin salto mayor.
- `next lint` está obsoleto y desaparece en Next 16. Hay que pasar a la CLI de ESLint antes de subir.
- Avisos de `next/image` en desarrollo: falta `priority` en `crearRecetaImagen.webp`, su `sizes` no cuadra
  en la receta, y `sulfitos.webp` cambia un lado sin el otro.
- `fondo-auth.webp` pesa 3,8 MB y `crearRecetaImagen.webp` 1,9 MB. Hay que comprimirlas.

## Lo siguiente

| Orden | Prompt | A la vez que otra |
|---|---|---|
| 1 | `prompts/seg-2-mongoose-9.md` | Con la limpieza |
| Cuando quieras | `prompts/limpieza-repo.md` | Con SEG-2 o SEG-3 |
| 2 | `prompts/seg-3-zod-4.md` | Con la limpieza, nunca con SEG-2 |
| 3 | `prompts/dependabot-2026-12.md` | Sola |

Los E2E usan los mismos puertos en todas: no se pueden lanzar en dos sesiones a la vez.
