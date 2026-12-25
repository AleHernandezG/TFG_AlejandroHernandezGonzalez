# <Bloque> · <título>

Preparado el <fecha>. Se pega el bloque de abajo en una sesión nueva. No se actualiza después: lo que
salga va a `estado/diario.md` y a `estado/por-probar.md`.

Da por sentado: <decisiones tomadas y supuestos, para corregirlos antes de lanzar>.

```text
Vas a implementar <bloque> de Cookr. Solo eso.

QUÉ LEER, EN ESTE ORDEN (lista cerrada, no explores más)
  1. CLAUDE.md
  2. docs/estado/plan-2026-09.md: solo el apartado <bloque>
  3. <fichero y apartado concretos>
  Skills: </cookr-tests, /cookr-endpoint, /cookr-interfaz... las que toquen>

QUÉ HAY QUE HACER
  <Paso 1. Qué cambia y en qué fichero.>
    Terminado cuando: <una orden y su resultado, o qué se ve en qué pantalla>
  <Paso 2...>

DÓNDE ESCRIBES
  Rama <nombre>, desde <base>. Carpetas: <...>

QUÉ NO TOCAS
  <Ficheros y comportamientos que tienen que seguir igual.>
  Si ves otro problema, apúntalo en por-probar.md y sigue.

DOCUMENTOS CONGELADOS
  docs/historico/, docs/decisiones/ ya aceptadas, docs/estado/prompt-*.md y docs/estado/prompts/

CÓMO TE VALIDAS
  cd backend && npm run lint && npm test
  cd frontend && npm run lint && npx tsc --noEmit
  <E2E o pantalla a 390, 768 y 1440, si toca>
  Si algo queda en rojo, dilo con su salida. No lo des por hecho.

PARA Y PREGUNTA SI
  <Decisión que no te corresponde, coste no previsto, dato que falta.>

CIERRE
  Sin commit, push ni PR. Actualiza el diario, pendientes.md y por-probar.md, y deja allí el
  mensaje de commit y la descripción del PR.
```
