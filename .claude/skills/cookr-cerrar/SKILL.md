---
name: cookr-cerrar
description: Cerrar un bloque de trabajo de Cookr. Comprueba, revisa, actualiza la documentación y deja preparados los textos de commit y PR.
disable-model-invocation: true
---

# Cerrar un bloque

1. **Comprobar.** `bash scripts/lint.sh`, `cd backend && npm test`, `node scripts/test-hooks.mjs` si has
   tocado `.claude/`, los tests del Worker si has tocado `gemini-proxy/` y los E2E si has tocado un flujo.
   Pega el resultado. Lo que no hayas ejecutado se dice.
2. **Revisar, de uno en uno.** `revisor-capas` si hay código, `revisor-interfaz` si hay pantallas,
   `revisor-seguridad` si hay autenticación, rutas o IA, y `revisor-documentacion` al final. Arregla lo
   que confirmes y vuelve al paso 1.
3. **Repasar el «Terminado cuando»** punto por punto. Uno sin cumplir significa bloque a medias.
4. **Documentar.** `docs/estado/plan-2026-09.md`, `docs/estado/pendientes.md` (la sección «Dónde estás ahora
   mismo» es la que sale al abrir sesión), una entrada arriba en `docs/estado/diario.md` y, si hubo una
   decisión que alguien podría deshacer sin saberlo, una ficha en `docs/decisiones/`. Un documento nuevo se
   añade a `docs/README.md`.
5. **Entregar.** `git status`, qué entra y qué no, mensajes de commit en inglés e imperativo sin firma,
   título y descripción del PR contra `develop` y las órdenes exactas. No hagas commit ni push.
