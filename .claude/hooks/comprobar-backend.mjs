#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

import { readPayload } from './lib/payload.mjs'

const projectDir = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd())
const backendDir = join(projectDir, 'backend')
const jest = join(backendDir, 'node_modules', 'jest', 'bin', 'jest.js')
const stampPath = join(projectDir, '.claude', '.ultima-verificacion-backend')
const WATCHED = [
  'backend/src',
  'backend/tests',
  'backend/.env.example',
  'frontend/.env.example',
  'frontend/src/config/ingredientes.ts',
  'docs/referencia/api.md',
]

function listFiles(path) {
  if (!existsSync(path)) return []
  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    const child = join(path, entry.name)
    return entry.isDirectory() ? listFiles(child) : [child]
  })
}

function changedFiles() {
  const { stdout } = spawnSync('git', ['status', '--porcelain', '--', ...WATCHED], {
    cwd: projectDir,
    encoding: 'utf8',
  })
  return (stdout ?? '').trim()
}

function fingerprint() {
  const hash = createHash('sha256')
  const files = WATCHED.flatMap((entry) => {
    const path = join(projectDir, entry)
    return /\.[a-z]+$/.test(entry) ? (existsSync(path) ? [path] : []) : listFiles(path)
  }).sort()
  for (const file of files) {
    hash.update(relative(projectDir, file).replaceAll('\\', '/'))
    hash.update('\0')
    hash.update(readFileSync(file))
    hash.update('\0')
  }
  return hash.digest('hex')
}

if (readPayload()?.stop_hook_active) process.exit(0)
if (!changedFiles()) process.exit(0)

const current = fingerprint()
const lastPassing = existsSync(stampPath) ? readFileSync(stampPath, 'utf8').trim() : ''
if (current === lastPassing) process.exit(0)

if (!existsSync(jest)) {
  process.stderr.write('Cambió el backend y no hay dependencias para pasar sus tests: `npm ci`.\n')
  process.exit(2)
}

const result = spawnSync(process.execPath, [jest, '--silent'], {
  cwd: backendDir,
  encoding: 'utf8',
  timeout: 170_000,
})
if (result.status === 0) {
  writeFileSync(stampPath, current)
  process.exit(0)
}

const reason = result.error?.code === 'ETIMEDOUT' ? 'no termina en 170 s' : 'falla'
const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`.trim()
process.stderr.write(
  `Cambió el backend y \`npm test\` ${reason}. Arréglalo antes de cerrar el turno, sin aflojar el test.\n\n` +
    `${output.slice(-4000)}\n`,
)
process.exit(2)
