#!/usr/bin/env node
import { decide, readPayload } from './lib/payload.mjs'
import { parseCommands } from './lib/shell.mjs'

const BLOCKED_GIT_SUBCOMMANDS = new Set([
  'commit',
  'push',
  'merge',
  'rebase',
  'tag',
  'cherry-pick',
  'revert',
  'am',
  'filter-branch',
  'filter-repo',
])
const GIT_OPTIONS_WITH_VALUE = new Set([
  '-C',
  '-c',
  '--git-dir',
  '--work-tree',
  '--namespace',
  '--exec-path',
  '--config-env',
])
const BLOCKED_GH_COMMANDS = new Map([
  ['pr', new Set(['create', 'merge', 'comment', 'review', 'edit', 'close', 'reopen', 'ready'])],
  ['issue', new Set(['create', 'comment', 'edit', 'close', 'reopen', 'delete', 'transfer'])],
  ['repo', new Set(['create', 'delete', 'edit', 'fork', 'rename', 'archive'])],
  ['release', new Set(['create', 'delete', 'edit', 'upload'])],
  ['gist', new Set(['create', 'delete', 'edit'])],
  ['label', new Set(['create', 'delete', 'edit', 'clone'])],
  ['secret', new Set(['set', 'delete'])],
  ['variable', new Set(['set', 'delete'])],
  ['workflow', new Set(['run', 'enable', 'disable'])],
  ['run', new Set(['rerun', 'cancel', 'delete'])],
])
const GH_API_WRITE_FLAGS = new Set(['-f', '-F', '--field', '--raw-field', '--input'])

function findDiscardedWork(subcommand, args) {
  const has = (...flags) => args.some((arg) => flags.includes(arg))
  const hasShort = (letter) => args.some((arg) => new RegExp(`^-[a-zA-Z]*${letter}`).test(arg))
  if (subcommand === 'reset') return has('--hard') ? 'git reset --hard' : null
  if (subcommand === 'clean') {
    const isDryRun = hasShort('n') || has('--dry-run')
    return !isDryRun && (hasShort('f') || has('--force')) ? 'git clean -f' : null
  }
  if (subcommand === 'checkout') {
    return has('--', '.', '-f', '--force') ? 'git checkout de ficheros' : null
  }
  if (subcommand === 'restore') {
    const onlyIndex = has('--staged', '-S') && !has('--worktree', '-W')
    return onlyIndex ? null : 'git restore'
  }
  if (subcommand === 'stash') {
    return ['drop', 'clear'].includes(args[0]) ? `git stash ${args[0]}` : null
  }
  if (subcommand === 'branch') return hasShort('D') ? 'git branch -D' : null
  return null
}

function findBlockedGitCommand(args) {
  let index = 0
  while (index < args.length) {
    const token = args[index]
    if (!token.startsWith('-')) {
      const subcommand = token.toLowerCase()
      if (BLOCKED_GIT_SUBCOMMANDS.has(subcommand)) {
        return { kind: 'history', label: `git ${subcommand}` }
      }
      const discarded = findDiscardedWork(subcommand, args.slice(index + 1))
      return discarded ? { kind: 'discard', label: discarded } : null
    }
    const [flag] = token.split('=')
    index += !token.includes('=') && GIT_OPTIONS_WITH_VALUE.has(flag) ? 2 : 1
  }
  return null
}

function isGhApiWrite(args) {
  const methodIndex = args.findIndex((arg) => /^(-X|--method)/.test(arg))
  const methodArg = args[methodIndex] ?? ''
  const method = /^(-X|--method)$/.test(methodArg)
    ? args[methodIndex + 1]
    : methodArg.replace(/^(-X|--method=)/, '')
  if (method) return method.toUpperCase() !== 'GET'
  return args.some((arg) => GH_API_WRITE_FLAGS.has(arg.split('=')[0]))
}

function findBlockedGhCommand(args) {
  const [group, action] = args.map((arg) => arg.toLowerCase())
  if (group === 'api') {
    return isGhApiWrite(args.slice(1))
      ? { kind: 'history', label: 'gh api (con método de escritura o cuerpo)' }
      : null
  }
  return BLOCKED_GH_COMMANDS.get(group)?.has(action)
    ? { kind: 'history', label: `gh ${group} ${action}` }
    : null
}

const PRODUCTION_WRITERS = /^(migrar|recalcular|normalizar):/
const LOCAL_DATA_WRITERS = /^(seed(:|$)|limpiar:)/

function findBlockedNpmCommand(args) {
  const values = args.filter((arg, index) => !arg.startsWith('-') && args[index - 1] !== '--prefix')
  if (!['run', 'run-script'].includes(values[0])) return null
  const script = values[1] ?? ''
  const label = `npm run ${script}`
  if (PRODUCTION_WRITERS.test(script)) {
    const writes = args.some((arg) => ['--apply', '--restaurar'].includes(arg.split('=')[0]))
    return writes ? { kind: 'production', label } : { kind: 'reads-atlas', label }
  }
  if (LOCAL_DATA_WRITERS.test(script)) return { kind: 'writes-db', label }
  if (script === 'pruebas:ui') return { kind: 'quota', label }
  return null
}

function findBlockedWranglerCommand(args) {
  const [group, action] = args.filter((arg) => !arg.startsWith('-'))
  const writes = group === 'deploy' || group === 'publish' || group === 'rollback'
  if (writes || (group === 'secret' && action !== 'list')) {
    return { kind: 'release', label: `wrangler ${group}` }
  }
  return null
}

function findBlocked({ name, args }) {
  if (name === 'git') return findBlockedGitCommand(args)
  if (name === 'gh') return findBlockedGhCommand(args)
  if (name === 'npm') return findBlockedNpmCommand(args)
  if (/^wrangler(@.*)?$/.test(name)) return findBlockedWranglerCommand(args)
  if (/^vercel(@.*)?$/.test(name)) return { kind: 'release', label: 'vercel' }
  return null
}

const REASONS = {
  history: (label) =>
    `Bloqueado: \`${label}\` lo ejecuta solo Alejandro. ` +
    'Deja los cambios en el árbol y entrégale git status, el mensaje de commit en inglés, el texto del PR y las órdenes exactas.',
  discard: (label) =>
    `Bloqueado: \`${label}\` tira trabajo que puede no estar en ningún commit. ` +
    'Para deshacer algo tuyo, edita ese fichero.',
  release: (label) =>
    `Bloqueado: \`${label}\` cambia producción. Prepara la orden y la comprobación previa (skill cookr-despliegue).`,
  production: (label) =>
    `Bloqueado: \`${label}\` escribe en el MONGODB_URI de backend/.env, que puede ser Atlas. Entrégale la orden exacta.`,
  'reads-atlas': (label) =>
    `\`${label}\` va en seco, pero se conecta al MONGODB_URI de backend/.env, que puede ser Atlas.`,
  'writes-db': (label) =>
    `\`${label}\` escribe datos en el MONGODB_URI de backend/.env. Confirma que no es Atlas.`,
  quota: (label) =>
    `\`${label}\` usa las claves reales y gasta cuota de Gemini, Pexels, Edamam, USDA y Cloudinary.`,
}
const ASKS_FIRST = new Set(['reads-atlas', 'writes-db', 'quota'])

const payload = readPayload()
const command = payload?.tool_input?.command
if (typeof command !== 'string') process.exit(0)

for (const parsed of parseCommands(command, payload.tool_name)) {
  const blocked = findBlocked(parsed)
  if (!blocked) continue
  const needsConfirmation = ASKS_FIRST.has(blocked.kind)
  const suffix = needsConfirmation
    ? ''
    : ` Si quiere que se lance desde aquí, puede escribirla con \`! <orden>\` en el prompt.`
  decide(needsConfirmation ? 'ask' : 'deny', REASONS[blocked.kind](blocked.label) + suffix)
  break
}
process.exit(0)
