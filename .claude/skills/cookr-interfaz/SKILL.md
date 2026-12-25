---
name: cookr-interfaz
description: Crear o cambiar pantallas y componentes del frontend de Cookr. Úsala al tocar cualquier .tsx visible, añadir una feature del cliente o rediseñar una pantalla.
---

# Interfaz de Cookr

Lee `docs/diseno/sistema.md`. Si la pantalla sale en `docs/estado/revision-ui-2026-09.md`, lee solo su ficha.

## Orden

1. Escribe en una frase qué viene a hacer la persona a esta pantalla. Ese gesto es el que más se ve.
2. Enumera los estados: cargando, vacío, error, sin sesión y con mucho contenido.
3. Tipos y llamada HTTP en `services/`, hook de TanStack Query en `features/<feature>/hooks/`, componentes
   en `features/<feature>/components/`. La página de `app/` solo compone.
4. Mira si ya existe en `components/common/` o `components/ui/` antes de crear otro.
5. Un solo árbol con clases por punto de corte. Diseña 390 y 768 antes que 1440.
6. Pruébala con la skill `cookr-navegador`.

## Reglas que se rompen sin querer

- Un visitante puede ver `/recetas/[id]`: cualquier acción con sesión pasa por `useAccionConSesion()`.
- Los alérgenos del perfil se pintan bloqueados con `aria-disabled`, nunca con `disabled`.
- El ciclo del bento del feed ocupa múltiplos de 3 celdas. Si lo cambias, comprueba que no quedan huecos.
- shadcn aquí va sobre React 18 y Next 14: los ejemplos de la web oficial asumen React 19.
- Las variables CSS se usan como `bg-(--warm-bg)`, sintaxis de Tailwind 4.
- Sin comentarios en el código.

## Comprobar

```bash
cd frontend && npm run lint && npx tsc --noEmit
```

Si el cambio es grande, pásale después el agente `revisor-interfaz`.
