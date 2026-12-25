# SEG-1 · Subir a Next 15 y React 19

Preparado el 25 de diciembre de 2026. Se pega el bloque de abajo en una sesión nueva. No se actualiza
después: lo que salga va a `estado/diario.md` y a `estado/por-probar.md`.

Da por sentado: se sube a la última 15.5 (la 15.5.31 a esta fecha) y no a la 16, porque es el salto más
corto que cierra los avisos críticos. En la 16 desaparece `next lint` y cambia el middleware.

```text
Vas a subir el frontend de Cookr de Next 14.2.35 a la última 15.5 y de React 18 a 19. Solo eso.

QUÉ LEER, EN ESTE ORDEN (lista cerrada, no explores más)
  1. CLAUDE.md
  2. docs/estado/auditoria-2026-12.md: solo el apartado "Seguridad"
  3. La guía oficial: https://nextjs.org/docs/app/guides/upgrading/version-15
  Skill: /cookr-navegador

QUÉ HAY QUE HACER
  1. next, eslint-config-next, react, react-dom, @types/react y @types/react-dom.
     Terminado cuando: npm ci no da conflictos de peer dependencies y npm audit no lista next.
  2. params y searchParams pasan a ser promesas. Páginas afectadas, en src/app:
     (main)/recetas/[id], completar-perfil, login, nueva-contrasena,
     recuperar-contrasena/pendiente, verificar-email y verificar-email/pendiente.
     Terminado cuando: npx tsc --noEmit sale limpio y npm run build termina.
  3. headers() pasa a ser asíncrona en src/lib/ipCliente.ts. Esa función pone la IP del
     cliente en el login y en el de Google: quien la llame en src/lib/auth.ts tiene que
     esperarla. Si se queda sin await, el login sigue funcionando y el límite vuelve a
     contar por la IP de Vercel sin que nada avise.
     Terminado cuando: has visto llegar x-client-ip al backend en un login local.
  4. fetch y GET dejan de cachearse por defecto. En src solo hay un fetch, en lib/auth.ts.
     Terminado cuando: has comprobado que no dependía de la caché.

DÓNDE ESCRIBES
  Rama chore/next-15, desde develop. Solo frontend/ y la documentación.

QUÉ NO TOCAS
  El backend, el diseño y el flujo del doble token. next-auth se queda en la 4, que ya
  admite React 19. Si ves otro problema, apúntalo en por-probar.md y sigue.

DOCUMENTOS CONGELADOS
  docs/historico/, docs/decisiones/ ya aceptadas, docs/estado/prompt-*.md y docs/estado/prompts/

CÓMO TE VALIDAS
  cd frontend && npm run lint && npx tsc --noEmit && npm run build
  cd frontend && CI=1 npx playwright test        (10 tests)
  Abre un drawer, un sheet y un diálogo a 390 y 1440 y mira la consola: el aviso
  "Function components cannot be given refs" tiene que haber desaparecido.

PARA Y PREGUNTA SI
  Una dependencia no admite React 19 y hay que cambiarla por otra.

CIERRE
  Sin commit, push ni PR. Actualiza CLAUDE.md (versiones y la trampa de los refs), el
  diario, pendientes.md y por-probar.md, y deja allí el mensaje de commit y el PR.
```
