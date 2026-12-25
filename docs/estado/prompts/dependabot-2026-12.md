# Dependabot · los tres PR de diciembre

Preparado el 25 de diciembre de 2026. Se pega el bloque de abajo en una sesión nueva. No se actualiza
después: lo que salga va a `estado/diario.md` y a `estado/por-probar-dependabot.md`.

Da por sentado: SEG-2 y SEG-3 ya están en `develop`. El #58 toca `backend/package.json` y conviene que
Dependabot lo rehaga encima.

Antes de pegarlo, desde la carpeta principal y con este PR de documentación ya en `develop`:

```bash
git fetch origin
git worktree add ../cookr-deps -b docs/dependabot origin/develop
cd ../cookr-deps
claude
```

```text
Vas a revisar los PR #57, #58 y #59 de Dependabot en Cookr y decir cuáles se pueden fusionar.

ANTES DE EMPEZAR: PUEDE HABER OTRA SESIÓN TRABAJANDO
  Es posible que haya sesiones en paralelo ordenando el repo y borrando ficheros obsoletos.
  - Esta sesión se abre dentro de su worktree, cookr-deps. Compruébalo con
    git rev-parse --show-toplevel; si estás en la carpeta principal, para y dímelo.
  - Para probar un PR: git fetch origin y git switch --detach origin/<rama del PR>, con el árbol limpio,
    y npm ci en su paquete. Al acabar, vuelve a docs/dependabot para escribir la documentación.
  - No borres, muevas ni ordenes nada ajeno a la tarea.
  - Los puertos 3000, 4000 y 27018 son comunes. Si están ocupados, espera o avisa; no mates el
    proceso ni uses scripts/dev.sh, que los libera a la fuerza.

COMPRUEBA PRIMERO
  Siguen abiertos (gh pr list) y su CI es posterior a SEG-2 y SEG-3. Si no, para y dame el comentario
  "@dependabot rebase" para que lo publique yo.

QUÉ LEER, EN ESTE ORDEN (lista cerrada, no explores más)
  1. CLAUDE.md
  2. El diff de package.json o del workflow de cada PR, con gh pr diff
  3. Las notas de versión de lo que cambia de versión mayor

QUÉ HAY QUE HACER
  1. #57, acciones de GitHub. Son saltos mayores: checkout y setup-node 5 a 7, cache 4 a 6 y
     upload-artifact 4 a 7. Mira qué cambia para .github/workflows/ci-cd.yml.
     Terminado cuando: el CI del PR está en verde y has comprobado en el log que la caché se guarda y
     se recupera.
  2. #58, backend: 10 paquetes, entre ellos express 4.22, express-rate-limit, @google/genai y
     google-auth-library.
     Terminado cuando: npm run lint, npm run build y npm test pasan en el worktree.
  3. #59, frontend: 15 paquetes, entre ellos radix-ui, react-hook-form, framer-motion y zustand.
     Terminado cuando: lint, tsc, build y los 10 E2E pasan, y has abierto un drawer, un sheet, un
     diálogo y crear receta a 390 y 1440 sin errores en la consola.
  4. Mira qué deja abierto npm audit en los dos paquetes después de esto.

QUÉ NO TOCAS
  El código. Si un PR pide cambios, dilo y propón un bloque aparte. Express se queda en la 4 y Next
  en la 15.

PARA Y PREGUNTA SI
  Un PR rompe algo o su CI está en rojo por una causa que no sea un E2E inestable.

CIERRE
  Sin commit, push, comentarios ni fusiones: lo hago yo. Dame una tabla con el veredicto de cada PR,
  el orden y los comandos. Entrada en el diario y detalle en por-probar-dependabot.md.
```
