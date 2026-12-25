---
name: cookr-prompt
description: Escribir el prompt de arranque de un bloque del plan de Cookr, para pegarlo en una sesión nueva.
argument-hint: "[bloque, por ejemplo F13]"
disable-model-invocation: true
---

# Prompt de arranque de un bloque

Un bloque por sesión. El prompt tiene que bastar a una sesión que no sabe nada de esta conversación.

1. Lee el apartado del bloque en `docs/estado/plan-2026-09.md` y su fila en `docs/estado/pendientes.md`.
2. Abre el código que va a tocar. No cites un fichero, una función o una cifra sin haberla visto hoy.
3. Si falta una decisión de producto, pregúntala antes de escribir.
4. Copia `docs/estado/prompts/PLANTILLA.md` en `docs/estado/prompts/<bloque>.md` y rellénala.
5. Repasa: ¿la lista de lectura es cerrada?, ¿cada «Terminado cuando» se comprueba con una orden o mirando
   una pantalla?, ¿dice dónde parar?

Si el bloque pasa de una jornada, pártelo en dos prompts. Entrega la ruta del fichero y lo que da por
sentado, para que se pueda corregir antes de lanzarlo.
