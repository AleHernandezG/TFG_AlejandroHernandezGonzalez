---
name: cookr-despliegue
description: Preparar y comprobar un despliegue de Cookr en Render, Vercel y Cloudflare. Prepara órdenes y comprobaciones; no despliega.
disable-model-invocation: true
---

# Desplegar Cookr

Los merges, el push y los cambios en paneles los hace quien mantiene el repo. Tu parte es dejarlo listo.

1. `gh pr view` y `gh pr checks`: qué entra y si el CI está verde. `ci-backend` en rojo bloquea Render; `e2e`
   y `ci-gemini-proxy` no, así que míralos a mano.
2. Variables nuevas: compara los `.env.example` con `git diff origin/main -- '*.env.example'` y di en qué
   panel va cada una. `GOOGLE_CLIENT_ID` y `CLIENT_IP_TOKEN` valen lo mismo en Render y en Vercel.
3. Compatibilidad: Vercel y Render no terminan a la vez. El frontend nuevo tiene que aguantar unos minutos
   con el backend viejo, y al revés.
4. Datos: si hay un script de migración, primero en seco. Escribe la orden con `--apply` y la de deshacer.
5. El Worker de `gemini-proxy/` no se despliega con el push. Si cambió, dilo.
6. Entrega: orden de los pasos, qué mirar después (`/health`, login, feed con alérgenos, una receta) y cómo
   volver atrás.

Lo pendiente de producción está en `docs/estado/pendientes.md` y la lista larga en `REVISION_DESPLIEGUE.md`.
