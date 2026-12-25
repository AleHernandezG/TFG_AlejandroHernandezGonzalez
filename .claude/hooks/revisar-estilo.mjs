#!/usr/bin/env node
import { relative, resolve } from 'node:path'

import { findStyleIssues } from './lib/style.mjs'
import { readPayload } from './lib/payload.mjs'

const projectDir = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd())
const payload = readPayload()
const toolInput = payload?.tool_input ?? {}
if (typeof toolInput.file_path !== 'string') process.exit(0)

const path = relative(projectDir, resolve(projectDir, toolInput.file_path)).replaceAll('\\', '/')
if (path.startsWith('..')) process.exit(0)

const edits =
  typeof toolInput.new_string === 'string'
    ? [{ before: toolInput.old_string ?? '', after: toolInput.new_string }]
    : [{ before: payload.tool_response?.originalFile ?? '', after: toolInput.content ?? '' }]

const issues = edits.flatMap(({ before, after }) => findStyleIssues(path, before, after))
if (issues.length === 0) process.exit(0)

process.stderr.write(
  `${path}: revisa lo que acabas de escribir.\n${issues.map((issue) => `- ${issue}`).join('\n')}\n`,
)
process.exit(2)
