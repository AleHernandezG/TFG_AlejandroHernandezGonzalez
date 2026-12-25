# Herramientas de Claude Code en Cookr

Qué hay puesto, qué se probó o se leyó y se descartó, y por qué. A 25 de diciembre de 2026. Todo lo que se
usa es gratuito. El método del que sale está en `metodo-cookr.md`.

La regla para añadir algo: una herramienta por función. Cada skill, plugin o servidor MCP ocupa contexto en
todas las sesiones, se use o no.

## Lo que hay en el repositorio

### Hooks (`.claude/hooks/`, declarados en `.claude/settings.json`)

| Hook | Cuándo | Qué hace |
|---|---|---|
| `cargar-estado` | Al abrir sesión | Imprime «Dónde estás ahora mismo» de `estado/pendientes.md` |
| `bloquear-ordenes` | Antes de una orden | Corta commit, push, PR, despliegues y los `--apply` contra la base. Pregunta en seeds, `limpiar:*`, `pruebas:ui` y mantenimiento en seco |
| `proteger-intocables` | Antes de leer o escribir | Protege los `.env` y las zonas congeladas |
| `bloquear-secretos` | Antes de escribir | Corta si el texto lleva una clave o una URI con contraseña |
| `revisar-estilo` | Después de editar | Avisa de comentarios en código y de las palabras vetadas |
| `formatear` | Después de editar | Prettier sobre el fichero tocado, solo en `frontend/` |
| `comprobar-backend` | Al terminar el turno | Pasa los tests del backend, solo si cambió |

Se prueban con `node scripts/test-hooks.mjs`, también en el CI. Los hooks no sustituyen a los tests barrera:
solo corren donde está Claude Code.

### Agentes (`.claude/agents/`)

Revisan y devuelven hallazgos con fichero y línea. No arreglan nada. Se lanzan de uno en uno al cerrar un
bloque, no en cada cambio: cada uno empieza de cero y eso cuesta tokens.

| Agente | Modelo | Mira |
|---|---|---|
| `revisor-capas` | sonnet | Rutas, controladores, servicios, repositorios y el suelo de alérgenos |
| `revisor-interfaz` | sonnet | Estados, accesibilidad, tamaños y aspecto de plantilla |
| `revisor-seguridad` | sonnet | Autenticación, permisos, inyección, redirecciones y secretos |
| `revisor-documentacion` | haiku | Que los documentos digan lo que hace el código |

### Skills (`.claude/skills/`)

`cookr-tests`, `cookr-endpoint` y `cookr-memoria` ya estaban. Se añaden `cookr-interfaz` y
`cookr-navegador`, que Claude carga solo cuando tocan, y `cookr-prompt`, `cookr-despliegue` y
`cookr-cerrar`, que solo arrancan si las escribes tú.

### Fuera de Claude Code

El job `seguridad` del CI pasa gitleaks por todo el historial, prueba los hooks y lanza `npm audit` como
informativo. No bloquea el despliegue. Dependabot abre como mucho un PR agrupado al mes por paquete, contra
`develop` y sin saltos de versión mayor.

## Navegador: `agent-browser` primero, Playwright después

Sí conviene aquí. La misma página de Cookr, medida en caracteres devueltos al contexto:

| Forma de mirarla | Caracteres |
|---|---|
| Árbol completo de Playwright MCP | 157.881 |
| `agent-browser snapshot` | 109.454 |
| `agent-browser snapshot -i -c` | 24.105 |
| `agent-browser read --outline` | 2.472 |
| `agent-browser read --filter` | 1.574 |

El ahorro viene de pedir poco. Un `snapshot` sin opciones apenas mejora a Playwright. Los E2E siguen siendo
de Playwright: son tests que se repiten, no exploración. Nunca se usa con `--profile`, `--auto-connect` ni
`--cdp`, que lo enganchan al navegador con tus sesiones abiertas.

## Descartado

| Qué | Por qué |
|---|---|
| [graphify](https://pantheon-org.github.io/agentic-context/analysis/graphify/) | El «71,5 veces menos tokens» [se midió sobre 52 ficheros](https://blog.gopenai.com/the-71-5x-token-cut-is-measured-on-52-files-the-code-benchmark-is-six-questions-32fc44807837) y lo publica el propio proyecto. Aquí la tabla «Qué leer» y las listas cerradas de los prompts hacen ese trabajo sin un grafo que mantener |
| caveman | Anuncia un 65 % y [JetBrains midió un 8,5 %](https://blog.jetbrains.com/ai/2026/07/speak-to-ai-agents-like-cavemen-tosave-tokens/). [Sus propias cifras](https://raw.githubusercontent.com/JuliusBrussee/caveman/main/docs/HONEST-NUMBERS.md) reconocen que añade entrada en cada turno, y empeora las explicaciones |
| `commit-commands` | Hace commit y push, justo lo que en este repositorio no hace Claude |
| `security-guidance` | Repite lo que ya cubren el hook de secretos, el agente y `/security-review` |
| `superpowers` | Trae su propio método completo y choca con este |
| `web-design-guidelines` | Sin licencia clara para copiarla |
| serena | Licencia poco clara y solapa con `typescript-lsp` |
| hallmark entero | 7 MB pensados para webs nuevas. Sus reglas útiles están en `../diseno/sistema.md` |

## Opcional, si algún día hace falta

| Qué | Licencia | Cuándo |
|---|---|---|
| [rtk](https://github.com/rtk-ai/rtk) | Apache-2.0 | Si las salidas de tests y git llenan el contexto. Recorta la salida de las órdenes |
| [knip](https://github.com/webpro-nl/knip) | ISC | Una pasada suelta para encontrar código y dependencias sin usar. Habría cazado `next-pwa` |
| [osv-scanner](https://github.com/google/osv-scanner) | Apache-2.0 | Contrastar `npm audit` antes de una versión |
| [semgrep](https://github.com/semgrep/semgrep) | LGPL | Análisis estático, tras cerrar los saltos de versión pendientes |
| [trailofbits/skills](https://github.com/trailofbits/skills) | CC-BY-SA | Una auditoría de seguridad a fondo |
| [impeccable](https://github.com/pbakaus/impeccable) | Apache-2.0 | Rediseñar la portada entera |
| `@axe-core/playwright` | MPL-2.0 | Fijar la accesibilidad con un test |
