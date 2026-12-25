# Por probar · Next 15 y React 19 · 25 de diciembre de 2026

Rama `chore/next-15`, sin commitear. Lo de la sesión anterior está en git:
`git show 5217963:docs/estado/por-probar.md`.

## Comprobado en local

| Qué | Resultado |
|---|---|
| `npm ci` | Sin conflictos de peer dependencies |
| `npm audit` | `next` ya no sale. Queda `brace-expansion`, ver abajo |
| Lint, tipos y build | Limpios. Los tres avisos de `<img>` ya estaban |
| E2E contra un build de producción, sin reintentos | 10 de 10. Los de receta y modo cocina, repetidos cuatro veces: 20 de 20 |
| `x-client-ip` en un login con correo | Llega al backend, con el token correcto |
| Drawer, sheet, diálogo y modo cocina a 390 y 1440, con `next dev` | Abren y cierran. Ni un aviso de refs ni un error en consola |
| El `fetch` de `lib/auth.ts` | Es un POST detrás de `headers()`, no dependía de la caché. Visto en el código |

## Lo que tienes que mirar tú

1. **Entrar con Google**, donde esté autorizado el dominio. Comparte `cabecerasIpCliente()` con el login de
   correo, pero ese camino no se ha ejecutado.
2. Un paseo por la web en producción: feed, receta, crear receta con foto y chat.
3. Volver a una pantalla ya visitada. Next 15 deja de reutilizar las páginas al navegar por enlaces, así que
   puede notarse alguna carga más.

## Visto y no tocado

- `brace-expansion` tiene avisos de gravedad alta. Se arregla con `npm audit fix`, sin salto mayor.
- `next lint` está obsoleto y desaparece en Next 16. Hay que pasar a la CLI de ESLint antes de subir.
- Avisos de `next/image` en desarrollo: falta `priority` en `crearRecetaImagen.webp`, su `sizes` no cuadra
  en la receta, y `sulfitos.webp` cambia un lado sin el otro.
- `.claude/skills/cookr-interfaz/SKILL.md` dice que shadcn va sobre React 18 y Next 14. Ya no.

## Commit y PR

`docs/pr.md` y `promt.md` se quedan fuera.

```bash
git add frontend CLAUDE.md README.md docs ":!docs/pr.md"
git commit -m "Upgrade frontend to Next 15.5 and React 19"
git push -u origin chore/next-15
gh pr create --base develop --title "Upgrade frontend to Next 15.5 and React 19" --web
```

Descripción:

```
## What

- Next 14.2.35 to 15.5.31 and React 18 to 19. Closes the critical
  advisories that Next 14 will not get patches for.
- Async params and searchParams in seven pages.
- cabecerasIpCliente() is async and awaited in both logins, so rate
  limits keep counting by the real client IP.
- Override for the postcss version pinned inside Next 15.5.
- Two E2E selectors scoped to main: React 19 keeps a hidden copy of
  streamed content for a moment.

## Testing

- E2E 10/10 on a production build with no retries
- Lint, types and build clean
- x-client-ip seen reaching the backend on a local login
- Drawer, sheet and dialogs at 390 and 1440: no ref warnings

## Pending

- Google login has to be checked with a real account
```
