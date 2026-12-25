# Limpieza · ficheros obsoletos, antiguos y mal colocados

Preparado el 25 de diciembre de 2026. Se pega el bloque de abajo en una sesión nueva. No se actualiza
después: lo que salga va a `estado/diario.md` y a `estado/por-probar-limpieza.md`.

Da por sentado: puede ir a la vez que SEG-2 o SEG-3, porque no entra en `backend/`. Primero enseña la lista
y no borra nada hasta tener el visto bueno. `docs/historico/`, las maquetas y los respaldos los protege un
hook, así que quedan fuera.

Los candidatos salen de buscar referencias por nombre el 25 de diciembre. Es una pista, no una prueba.

Antes de pegarlo, desde la carpeta principal y con este PR de documentación ya en `develop`:

```bash
git fetch origin
git worktree add ../cookr-limpieza -b chore/limpieza-repo origin/develop
cd ../cookr-limpieza
claude
```

```text
Vas a ordenar el repositorio de Cookr: borrar lo obsoleto y colocar lo que está fuera de sitio.
No cambia nada de lo que hace la web.

ANTES DE EMPEZAR: HAY OTRAS SESIONES TRABAJANDO
  Es posible que a la vez se esté subiendo Mongoose (SEG-2) o Zod (SEG-3), y las dos tocan backend/.
  - Esta sesión se abre dentro de su worktree, cookr-limpieza. Compruébalo con git rev-parse --show-toplevel.
    Si estás en la carpeta principal, para y dímelo: los hooks solo protegen la carpeta donde se abre
    la sesión. Lo primero es npm ci en backend/ y en frontend/.
  - NO TOCAS backend/ ni .github/. Lo que sobre ahí se apunta y va en otra sesión.
  - Mira git worktree list y las ramas abiertas. Si otra rama ha cambiado un fichero que ibas a
    borrar o mover (git diff --name-only origin/develop...<rama>), déjalo y apúntalo.
  - Los puertos 3000, 4000 y 27018 son comunes. Si están ocupados, espera o avisa; no mates el
    proceso ni uses scripts/dev.sh, que los libera a la fuerza.

QUÉ LEER, EN ESTE ORDEN (lista cerrada)
  1. CLAUDE.md
  2. docs/README.md
  3. docs/referencia/estructura-frontend.md
  Para decidir sobre un candidato, abre ese fichero entero.

FASE 1. INVENTARIO, SIN TOCAR NADA
  Una tabla: ruta, qué es, quién lo usa, propuesta (borrar, mover a X, se queda) y por qué.
  Para «quién lo usa» busca imports (relativos, con alias y dinámicos), package.json, workflows,
  hooks, skills y enlaces de la documentación. Que nadie lo nombre no basta: ábrelo.

  Candidatos para empezar:
    Raíz       PLAN_AUDITORIA.md, el plan de julio. Lo citan docs/README.md, auditoria-2026-09.md y
               plan-2026-09.md. Un informe cerrado no debería vivir en la raíz.
    docs/      informe_auditoria_mejoras.md, presentacion_cookr.html y video_auditoria_cookr.webp
               (2,4 MB), sueltos. docs/README.md ya avisa de que dan cifras viejas.
               docs/estado/: auditoria-2026-09, revision-ui-2026-09 y prompt-2026-10, ¿siguen vivos?
    scripts/   liberarPuertos.txt, que mata TODOS los procesos de Node. test-auth.sh y test-auth.ps1,
               ¿los sustituyen los tests?
    frontend/  src/stores/despensaStore.ts (vacío, solo un comentario) y perfilStore.ts
               Datos de prueba sin import: datosColeccion.ts, datosPerfil.ts, datosDetalle.ts y
               datosTendencias.ts
               components/ui/checkbox.tsx y tabs.tsx, sin uso
    Ramas      Todas las de feature están ya dentro de develop, en local y en origin.

  SE QUEDA, aunque lo parezca:
    public/images/hero/autores.txt, que son los créditos de las fotos.

  PARA AQUÍ. Enséñame la tabla y espera mi visto bueno. No borres nada antes.

FASE 2. LO APROBADO
  1. Usa git rm y git mv. Un tipo de cambio cada vez: código muerto, scripts, documentos.
  2. Corrige en el mismo cambio los enlaces y las menciones a lo que se mueva.
     Terminado cuando: git grep con cada nombre borrado o movido no da resultados fuera de
     docs/historico/.
  3. Actualiza docs/README.md y estructura-frontend.md.
     Terminado cuando: cada ruta que citan existe.
  4. Las ramas no las borras: dame los comandos. Con git branch -d, nunca -D. Quedan fuera main,
     develop, las de Dependabot y las de sesiones abiertas.

QUÉ NO TOCAS
  docs/historico/, docs/diseno/stitch/, docs/diseno/wireframes/ y backend/respaldos/. Los protege un
  hook: no lo rodees. Si algo debería acabar en docs/historico/, dame el git mv y lo lanzo yo.
  Los .env, promt.md y docs/pr.md si aparecen sin seguimiento, y docs/decisiones/.
  Nada de reescribir la historia de git, cambiar nombres de identificadores ni refactorizar.

DOCUMENTOS CONGELADOS
  docs/historico/, docs/decisiones/ ya aceptadas, docs/estado/prompt-*.md y docs/estado/prompts/.
  Su texto no se cambia. Se puede proponer moverlos, no editarlos.

CÓMO TE VALIDAS
  cd frontend && npm run lint && npx tsc --noEmit && npm run build
  cd frontend && CI=1 npx playwright test        (10 tests; compila el backend, necesita su npm ci)
  node scripts/test-hooks.mjs                    (43 pruebas)
  cd backend && npm test                         (hay tests que leen docs/ y frontend/)
  Si algo queda en rojo, dilo con su salida. No lo des por hecho.

PARA Y PREGUNTA SI
  - Un fichero tiene información que no está en ningún otro sitio.
  - No sabes si algo se usa a mano, fuera del repo.

CIERRE
  Sin commit, push ni PR. Entrada en el diario. En por-probar-limpieza.md, no en por-probar.md: la
  lista final de borrados y movidos, lo que quedó pendiente en backend/, el mensaje de commit, la
  descripción del PR contra develop y cómo quitar el worktree. En pendientes.md toca solo tu parte.
```
