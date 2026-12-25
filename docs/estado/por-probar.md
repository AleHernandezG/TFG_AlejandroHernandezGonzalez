# Por probar · sesión del 25 de diciembre de 2026

Rama `chore/metodo-y-mejoras-web`, sin commitear. Lo de la sesión anterior, con sus pasos y sus textos, está
en git: `git show e3c7eae:docs/estado/por-probar.md`.

## Comprobado en local

| Qué | Resultado |
|---|---|
| Tests del backend, con las dependencias parcheadas | 366 de 366 |
| Tests del Worker | 10 de 10 |
| E2E contra un build de producción, sin reintentos | 10 de 10 |
| Lint y tipos | Limpios. Tres avisos de `<img>` que ya estaban |
| Hooks | 43 de 43 |
| gitleaks sobre 162 commits | Sin hallazgos |
| Pantallas a 390, 768 y 1440 | Feed a 768 y 1440; receta, modo cocina y Discover a 390 |

## Lo que tienes que mirar tú

Con un móvil de verdad:

1. Abre una receta, cambia las porciones y pulsa «Cocinar». Los ingredientes del modo cocina tienen que
   llevar las cantidades nuevas.
2. Deja el móvil quieto más tiempo del que tarda en apagarse solo. La pantalla debe seguir encendida.
3. Cambia de aplicación, vuelve y repite el paso 2.
4. Pulsa «Leer en voz alta». Lee el paso y avanza solo. Al cerrar, se calla.

En el ordenador:

1. En el feed pon dos filtros, cierra el panel y quítalos desde los chips.
2. Con alérgenos en el perfil, tiene que salir «Ocultamos las recetas con...».
3. Abre Colección y Despensa con la ventana a 768 px.

## Sin comprobar

- El modo cocina en un móvil real: pantalla encendida y voz.
- El job `seguridad` en GitHub. Sus órdenes van bien en Windows; en Linux corren por primera vez con el PR.
- Colección y Despensa en tablet, vistas solo en código.
- Los agentes revisores, que están escritos y no se han lanzado.
- Producción.

## Commits y PR

Primero el PR de la rama anterior, que ya está subida. Su descripción está en el `por-probar.md` de `e3c7eae`.

```bash
gh pr create --base develop --head feat/barreras-contrato-callback --title "Return to callbackUrl after login, barrier tests, API contract and decision records" --web
```

Después, los commits de esta. `docs/pr.md` y `promt.md` se quedan fuera.

```bash
git add frontend/src frontend/e2e
git commit -m "Add cooking mode, visible filters, empty states and tablet grids"

git add frontend/package.json frontend/package-lock.json backend/package-lock.json
git commit -m "Patch vulnerable dependencies and drop unused next-pwa"

git add .claude/settings.json .claude/agents .claude/hooks .claude/skills scripts/test-hooks.mjs .gitignore
git commit -m "Add Claude Code hooks, review agents and skills"

git add .github
git commit -m "Scan secrets in CI and enable Dependabot"

git add CLAUDE.md docs ":!docs/pr.md"
git commit -m "Document design system, tooling and December web audit"

git push -u origin chore/metodo-y-mejoras-web
gh pr create --base develop --title "Add cooking mode, visible filters and Claude Code tooling" --web
```

Descripción:

```
## What

- Full-screen cooking mode: one step at a time, scaled ingredients,
  optional voice and screen kept awake. Replaces the hands-free button.
- Active filters shown as removable chips, plus a notice about the
  allergens hidden by the profile.
- Empty and error states with a way out. Tablet grids from 768 px.
- Compatible dependency patches; next-pwa removed, it was never used.
- Claude Code hooks, review agents and skills. New CI job: gitleaks,
  hook tests and an informative npm audit. It does not block deploys.

## Testing

- Backend 366/366, Worker 10/10, E2E 10/10 on a production build
- Hooks 43/43, lint and types clean

## Pending

- Next 14, Mongoose 8 and Zod 3 have advisories that need a major
  upgrade. See docs/estado/auditoria-2026-12.md
- Screen wake lock and voice not tested on a real phone
```
