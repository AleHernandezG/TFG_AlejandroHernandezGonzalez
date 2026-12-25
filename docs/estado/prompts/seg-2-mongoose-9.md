# SEG-2 · Subir a Mongoose 9

Preparado el 25 de diciembre de 2026. Se pega el bloque de abajo en una sesión nueva. No se actualiza
después: lo que salga va a `estado/diario.md` y a `estado/por-probar-seg-2.md`.

Da por sentado: se sube a la última 9 (la 9.13.6 a esta fecha), va antes que SEG-3 y que los PR de Dependabot,
y puede coincidir con la sesión de limpieza (`limpieza-repo.md`). SEG-3 no puede ir a la vez: las dos
tocan `backend/package.json`.

Antes de pegarlo, desde la carpeta principal y con este PR de documentación ya en `develop`:

```bash
git fetch origin
git worktree add ../cookr-seg-2 -b chore/mongoose-9 origin/develop
cd ../cookr-seg-2
claude
```

```text
Vas a subir el backend de Cookr de Mongoose 8.24 a la última 9. Solo eso.

ANTES DE EMPEZAR: PUEDE HABER OTRA SESIÓN TRABAJANDO
  Es posible que haya sesiones en paralelo ordenando el repo y borrando ficheros obsoletos.
  - Esta sesión se abre dentro de su worktree, cookr-seg-2. Compruébalo con git rev-parse --show-toplevel.
    Si estás en la carpeta principal, para y dímelo: los hooks solo protegen la carpeta donde se abre
    la sesión. Lo primero es npm ci en backend/ y en frontend/.
  - No lleva .env, y está bien: los tests levantan su propio Mongo. No copies el .env.
  - Si un fichero de esta lista ya no está, no lo recrees: búscalo con
    git log --all --oneline -- <ruta>, que puede haberse movido.
  - No borres, muevas ni ordenes nada ajeno a la tarea. No uses git stash, reset, clean ni checkout
    para quitar cambios que no sean tuyos.
  - Los puertos 3000, 4000 y 27018 son comunes. Antes de los E2E mira si están ocupados. Si lo
    están, espera o avisa; no mates el proceso ni uses scripts/dev.sh, que los libera a la fuerza.

QUÉ LEER, EN ESTE ORDEN (lista cerrada, no explores más)
  1. CLAUDE.md
  2. docs/estado/auditoria-2026-12.md: solo el apartado "Seguridad"
  3. La guía oficial: https://mongoosejs.com/docs/migrating_to_9.html
  4. backend/src/repositories/ y backend/src/models/
  Skill: /cookr-tests

QUÉ HAY QUE HACER
  1. Antes de tocar nada, npm test. Apunta la cifra: se esperan 366 en 26 ficheros.
  2. mongoose a la última 9, en backend/package.json. Pide Node 20.19 o superior: ajusta engines,
     que ahora dice >=20.0.0.
     Terminado cuando: npm ls mongodb enseña solo la 7.8.0 o posterior y npm audit --omit=dev ya no
     lista mongodb ni mongoose.
  3. Mongoose 9 lanza un error con los updates que llevan un pipeline (un array). Hay tres, y son los
     que hacen atómicos me gusta, guardar y seguir:
       recetaRepository.ts, el de likes y el de recetasGuardadas
       usuarioRepository.ts, el de seguidos
     Pon updatePipeline: true en cada uno, no el ajuste global. No los cambies por leer y guardar:
     volverían los 500 con dos pulsaciones a la vez.
     Terminado cuando: pasan tests/escrituras.concurrentes.test.ts y tests/usuarios.seguir.test.ts.
  4. { new: true } está obsoleto y avisa en cada llamada. Pasa a { returnDocument: "after" } en los
     repositorios de receta, despensa, usuario y token.
     Terminado cuando: grep -rn "new: true" backend/src no da nada y npm test no enseña avisos
     [MONGOOSE].
  5. Revisa los tipos. FilterQuery pasa a QueryFilter y los filtros son más estrictos. Hoy no hay
     FilterQuery ni hooks pre/post en src, pero compruébalo.
     Terminado cuando: npm run lint, npx tsc --noEmit -p tsconfig.test.json y npm run build salen
     limpios, sin "as any" nuevos.
  6. Los scripts de src/scripts corren con ts-node --transpile-only, así que un fallo de tipos no
     avisa. Repasa sus llamadas a Mongoose leyendo el código. NO los ejecutes: van contra el
     MONGODB_URI del .env, que puede ser Atlas.

DÓNDE ESCRIBES
  Rama chore/mongoose-9, desde develop. Solo backend/ y la documentación que se nombra en CIERRE.

QUÉ NO TOCAS
  Zod (es SEG-3), Express, las demás dependencias, el frontend y el comportamiento de la API.
  Si ves otro problema, apúntalo en por-probar-seg-2.md y sigue. Nada de npm audit fix --force.

DOCUMENTOS CONGELADOS
  docs/historico/, docs/decisiones/ ya aceptadas, docs/estado/prompt-*.md y docs/estado/prompts/

CÓMO TE VALIDAS
  cd backend && npm run lint && npm run build && npm test
  cd frontend && npm ci && CI=1 npx playwright test        (10 tests)
  Si algo queda en rojo, dilo con su salida. No lo des por hecho.

PARA Y PREGUNTA SI
  - Un test solo pasa cambiando lo que comprueba.
  - El driver 7 pide una versión de MongoDB que Atlas podría no tener. Mira el mínimo en sus notas de
    versión y di dónde se comprueba en Atlas; no te conectes.

CIERRE
  Sin commit, push ni PR. Actualiza la fila SEG-2 de auditoria-2026-12.md y de pendientes.md, y añade
  una entrada al diario. En por-probar-seg-2.md, no en por-probar.md, que lo puede estar usando otra
  sesión: qué probar en producción (login, feed, me gusta, guardar, seguir, despensa), el mensaje de
  commit y la descripción del PR contra develop. Di también cómo quitar el worktree al fusionar.
```
