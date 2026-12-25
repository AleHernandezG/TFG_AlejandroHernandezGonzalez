#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

import { readPayload } from './lib/payload.mjs'

const projectDir = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd())
const frontendDir = join(projectDir, 'frontend')
const prettier = join(frontendDir, 'node_modules', 'prettier', 'bin', 'prettier.cjs')

const filePath = readPayload()?.tool_input?.file_path
if (typeof filePath !== 'string') process.exit(0)

const absolutePath = resolve(projectDir, filePath)
const inFrontend = relative(frontendDir, absolutePath).replaceAll('\\', '/')
if (!/^(src|e2e)\/.*\.(ts|tsx|css)$/.test(inFrontend)) process.exit(0)
if (!existsSync(absolutePath) || !existsSync(prettier)) process.exit(0)

try {
  execFileSync(
    process.execPath,
    [prettier, '--write', '--ignore-unknown', '--log-level', 'silent', inFrontend],
    { cwd: frontendDir, stdio: 'ignore', timeout: 25_000 },
  )
} catch (error) {
  process.stderr.write(`Prettier no ha podido con ${inFrontend}: ${error.message}\n`)
}
process.exit(0)
