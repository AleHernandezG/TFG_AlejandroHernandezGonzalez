# SEG-3 · Subir a Zod 4 en el backend

Preparado el 25 de diciembre de 2026. Se pega el bloque de abajo en una sesión nueva. No se actualiza
después: lo que salga va a `estado/diario.md` y a `estado/por-probar-seg-3.md`.

Da por sentado: SEG-2 ya está fusionado en `develop`. Se sube a la última 4 (la 4.6.7 a esta fecha), que es la
que ya usa el frontend. Puede coincidir con la sesión de limpieza (`limpieza-repo.md`).

Lo de los alérgenos del paso 3 está comprobado con las dos versiones instaladas: al editar mandando solo
el título, Zod 3 devuelve `{titulo}` y Zod 4 devuelve `{titulo, dietas: [], alergenos: []}`.

Antes de pegarlo, desde la carpeta principal y con este PR de documentación ya en `develop`:

```bash
git fetch origin
git worktree add ../cookr-seg-3 -b chore/zod-4 origin/develop
cd ../cookr-seg-3
claude
```

```text
Vas a subir el backend de Cookr de Zod 3.25 a la última 4. Solo eso.

ANTES DE EMPEZAR: PUEDE HABER OTRA SESIÓN TRABAJANDO
  Es posible que haya sesiones en paralelo ordenando el repo y borrando ficheros obsoletos.
  - Esta sesión se abre dentro de su worktree, cookr-seg-3. Compruébalo con git rev-parse --show-toplevel.
    Si estás en la carpeta principal, para y dímelo: los hooks solo protegen la carpeta donde se abre
    la sesión. Lo primero es npm ci en backend/ y en frontend/.
  - No lleva .env, y está bien: los tests levantan su propio Mongo. No copies el .env.
  - Si un fichero de esta lista ya no está, no lo recrees: búscalo con
    git log --all --oneline -- <ruta>, que puede haberse movido.
  - No borres, muevas ni ordenes nada ajeno a la tarea. No uses git stash, reset, clean ni checkout
    para quitar cambios que no sean tuyos.
  - Los puertos 3000, 4000 y 27018 son comunes. Antes de los E2E mira si están ocupados. Si lo
    están, espera o avisa; no mates el proceso ni uses scripts/dev.sh, que los libera a la fuerza.

COMPRUEBA PRIMERO
  backend/package.json en develop tiene mongoose 9. Si sigue en la 8, para: SEG-2 no está fusionado.

QUÉ LEER, EN ESTE ORDEN (lista cerrada, no explores más)
  1. CLAUDE.md
  2. docs/estado/auditoria-2026-12.md: solo el apartado "Seguridad"
  3. La guía oficial: https://zod.dev/v4/changelog
  4. backend/src/lib/validadores.ts y backend/src/middlewares/validarBody.ts. Son los dos únicos
     ficheros de src que importan zod.
  5. backend/src/services/recetasService.ts: alergenosActualizados() y dietasActualizadas()
  Skill: /cookr-tests

QUÉ HAY QUE HACER
  1. CON ZOD 3 TODAVÍA PUESTO, escribe los tests que faltan y míralos en verde:
       - PUT /api/recetas/:id mandando solo el título conserva los alérgenos declarados a mano y las
         dietas. Usa un alérgeno que no salga de los ingredientes, o el detector tapará el fallo.
       - El cuerpo 400 (error, errores[].campo y errores[].mensaje) de cada esquema con mensaje
         propio: campo ausente, null y tipo equivocado.
     Terminado cuando: pasan con Zod 3. Son la referencia para comparar.
  2. zod a la última 4.
     Terminado cuando: npm ls zod enseña 4.6.6 o posterior y npm audit --omit=dev no lo lista.
  3. EL PASO DELICADO. En Zod 4, un campo con .default() dentro de .partial() ya no se queda ausente:
     se rellena. esquemaEditarRecetaBody es esquemaCrearRecetaBody.partial(), así que editar el
     título mandaría alergenos: [] y dietas: [] y borraría lo declarado a mano. Es un fallo de salud,
     no de formato. Separa los campos con default para que editar no los lleve.
     Terminado cuando: el test del paso 1 sigue en verde, y lo has visto en rojo sin el arreglo.
  4. required_error, invalid_type_error y errorMap desaparecen: van en un solo parámetro error, donde
     issue.input === undefined separa «falta» de «tipo equivocado». En validarBody, .errors pasa a
     .issues, y ZodSchema a ZodType.
     Ojo: quien no lo adapta no siempre ve un error. Con las opciones viejas, Zod 4 responde
     "Invalid input: expected string, received undefined", en inglés.
     Terminado cuando: ningún 400 con mensaje propio ha cambiado de texto.
  5. Los campos sin mensaje propio respondían "Required" y ahora darían una frase en inglés. Decide un
     solo texto en español para «falta el campo» y aplícalo en validarBody o en la configuración.
     Terminado cuando: ningún 400 sale en inglés, con un test que lo fije.
  6. El aviso GHSA-mrhx-c7xc-m3w5 va de listas sin límite. Pon un .max() razonable a las que no lo
     tienen: cuerpo de la despensa, alergias, preferencias, dietas, alergenos, ingredientes y pasos.
     Terminado cuando: una lista por encima del tope da 400, y el tope no deja fuera ninguna receta
     de los seeds.

DÓNDE ESCRIBES
  Rama chore/zod-4, desde develop. Solo backend/ y la documentación que se nombra en CIERRE.

QUÉ NO TOCAS
  El formato del 400, que el frontend lee. El suelo de alérgenos de recetasService. El frontend y las
  demás dependencias. Si ves otro problema, apúntalo en por-probar-seg-3.md y sigue.
  Nada de npm audit fix --force.

DOCUMENTOS CONGELADOS
  docs/historico/, docs/decisiones/ ya aceptadas, docs/estado/prompt-*.md y docs/estado/prompts/

CÓMO TE VALIDAS
  cd backend && npm run lint && npm run build && npm test
  cd frontend && npm ci && CI=1 npx playwright test        (10 tests)
  Si algo queda en rojo, dilo con su salida. No lo des por hecho.

PARA Y PREGUNTA SI
  - Hay que cambiar un mensaje que ya ve el usuario, fuera de los del paso 5.
  - Un tope del paso 6 no tiene un número evidente.

CIERRE
  Sin commit, push ni PR. Actualiza la fila SEG-3 de auditoria-2026-12.md y de pendientes.md, los
  topes nuevos en docs/referencia/api.md, la trampa del .default() con .partial() en CLAUDE.md y una
  entrada en el diario. En por-probar-seg-3.md, no en por-probar.md: qué probar en producción (editar
  solo el título de una receta con un alérgeno puesto a mano), el mensaje de commit y la descripción
  del PR contra develop. Di también cómo quitar el worktree al fusionar.
```
