#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const SOURCE = 'docs/estado/pendientes.md'
const SECTION = /^##\s+Dónde estás ahora mismo/
const MAX_CHARS = 2500

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
const statePath = join(projectDir, SOURCE)

function readState() {
  if (!existsSync(statePath)) return null
  const lines = readFileSync(statePath, 'utf8').split(/\r?\n/)
  const start = lines.findIndex((line) => SECTION.test(line))
  if (start === -1) return null
  const length = lines.slice(start + 1).findIndex((line) => /^(##\s|---)/.test(line))
  return lines
    .slice(start + 1, length === -1 ? undefined : start + 1 + length)
    .join('\n')
    .trim()
}

const state = readState()
process.stdout.write(
  state
    ? `Estado de Cookr, sacado de ${SOURCE}. Lee solo lo que pida la tarea (tabla «Qué leer» de CLAUDE.md).\n\n${state.slice(0, MAX_CHARS)}\n`
    : `Falta la sección «Dónde estás ahora mismo» en ${SOURCE}. Este hook la imprime al abrir sesión.\n`,
)
