import { existsSync } from 'node:fs'
import { isAbsolute, relative, resolve } from 'node:path'

export const projectDir = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd())

export function isEnvFile(projectPath) {
  return /(^|\/)\.env([.*?][^/]*)?$/.test(projectPath) && !projectPath.endsWith('.env.example')
}

const PROTECTED_AREAS = [
  {
    matches: isEnvFile,
    reason:
      'Los .env guardan claves reales y la sesión no los lee ni los escribe. ' +
      'Si falta una variable, añade su nombre al .env.example de su paquete y a CLAUDE.md, y pide el valor.',
  },
  {
    matches: (path) => /^docs\/historico(\/|$)/.test(path),
    reason: 'docs/historico/ es la foto de lo que fue y no se cambia. Lo vigente va en docs/estado/ o docs/referencia/.',
  },
  {
    matches: (path) => /^docs\/diseno\/(stitch|wireframes)(\/|$)/.test(path),
    reason: 'Las maquetas son material de referencia y no se editan. El diseño vigente está en docs/diseno/sistema.md.',
  },
  {
    matches: (path) => /^backend\/respaldos(\/|$)/.test(path),
    reason: 'backend/respaldos/ guarda las copias para deshacer migraciones de datos.',
  },
]

export function toProjectPath(filePath, cwd = projectDir) {
  const native =
    process.platform === 'win32' ? filePath.replace(/^\/([a-z])(?=\/)/i, '$1:') : filePath
  const absolute = isAbsolute(native) ? native : resolve(cwd, native)
  return relative(projectDir, absolute).replaceAll('\\', '/')
}

export function isAcceptedAdr(projectPath) {
  return (
    /^docs\/decisiones\/\d{4}-[^/]+\.md$/.test(projectPath) &&
    existsSync(resolve(projectDir, projectPath))
  )
}

export function findProtectedArea(projectPath) {
  return PROTECTED_AREAS.find(({ matches }) => matches(projectPath)) ?? null
}
