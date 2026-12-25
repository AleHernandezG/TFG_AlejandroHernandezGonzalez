# Por probar · SEG-2, Mongoose 9 · 25 de diciembre de 2026

Rama `chore/mongoose-9`, contra `develop`. Mongoose 8.24.15 → 9.13.6 y driver de MongoDB 7.9.1. La API responde
igual que antes.

## Antes de desplegar

El driver 7 necesita MongoDB 4.4 o posterior en el servidor. En el repo no pone qué versión tiene Atlas. Míralo en
cloud.mongodb.com, en la página de clusters: la ficha del tuyo indica la versión. Si es menor que 4.4, no lo pases a
`main`, porque el backend no conectaría.

Mongoose 9 pide Node 20.19. Render tiene `NODE_VERSION=22`, así que cumple.

## Qué probar en producción

1. En los logs de Render, que arranca y conecta a Mongo sin errores ni avisos `[MONGOOSE]`.
2. Login con correo y con Google.
3. Feed: carga, baja a la segunda página y prueba un filtro de alérgenos.
4. Me gusta: ponlo, recarga y quítalo. El contador tiene que volver a donde estaba.
5. Guardar una receta: aparece en la colección y desaparece al quitarla.
6. Seguir y dejar de seguir a alguien, recargando entre medias.
7. Despensa: añade dos ingredientes, **edita la cantidad de uno**, borra el otro y vacíala. Editar es lo que más
   interesa: es la única consulta cuyo filtro ha cambiado.

## Qué se comprobó aquí

- `npm test`: 366 en 26 ficheros, sin avisos `[MONGOOSE]`. Lint, build y tipos de los tests, limpios.
- E2E: 10 de 10, sin reintentos.
- Añadir, editar, borrar y vaciar la despensa contra un Mongo efímero, con ids que no existen o mal formados: 404.
- `npm audit --omit=dev` ya no lista `mongodb` ni `mongoose`.
- Los scripts de `src/scripts`, solo leídos.

## Visto y no tocado

- `npm audit --omit=dev` en el backend sigue con dos avisos: `zod` (alta, es SEG-3) y `qs` (moderada, se va con
  `npm audit fix` sin salto mayor).
- `tests/setup.ts` pasa `runtimeAdapters: { os }` al conectar. Si alguien lo quita, todos los tests se cuelgan 30 s en
  el `beforeAll`. El driver marca la opción como experimental: si una versión futura la cambia, se notará ahí.
  Convendría una línea en la skill `cookr-tests`.

## Commit

```bash
cd "/c/Users/usuario/Desktop/Asuntos Generales/TFG/cookr-seg-2"
git add backend docs/estado
git commit -m "Upgrade backend to Mongoose 9"
git push -u origin chore/mongoose-9
gh pr create --base develop --title "Upgrade backend to Mongoose 9"
```

`gh` pregunta por la descripción. Es esta:

```markdown
Sube Mongoose de 8.24 a 9.13.6, que trae el driver de MongoDB 7.9.1. Cierra SEG-2: GHSA-qmhq-mh7j-xr7c y
GHSA-77w5-j825-v4qm.

- Los tres updates con pipeline (me gusta, guardar y seguir) activan `updatePipeline` uno a uno. Siguen siendo
  atómicos.
- `{ new: true }` pasa a `{ returnDocument: "after" }`.
- Editar un ingrediente de la despensa filtra con el id como texto y Mongoose lo convierte, porque los tipos nuevos no
  aceptan ahí un `ObjectId`.
- `tests/setup.ts` le pasa `os` al driver: lo carga con un `import()` que Jest no admite. Ningún test cambia lo que
  comprueba.
- `engines` pide Node 20.19 o posterior.

Antes de pasar a `main`: confirmar que Atlas tiene MongoDB 4.4 o posterior.
```

## Quitar el worktree, con el PR fusionado

Desde la carpeta principal, y con esta sesión cerrada:

```bash
cd "/c/Users/usuario/Desktop/Asuntos Generales/TFG/TFG_AlejandroHernandezGonzalez"
git fetch origin
git worktree remove "../cookr-seg-2"
git branch -d chore/mongoose-9
```

Si `worktree remove` protesta, es que queda algo sin commitear: míralo antes de usar `--force`. Si es `branch -d` el
que protesta, tu `develop` local va por detrás; actualízalo y repite.
