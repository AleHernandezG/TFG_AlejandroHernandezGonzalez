import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { findStyleIssues } from '../.claude/hooks/lib/style.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const j = (...parts) => parts.join('')

function run(hook, payload) {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [join(root, '.claude', 'hooks', `${hook}.mjs`)],
    {
      cwd: root,
      encoding: 'utf8',
      input: JSON.stringify(payload),
      env: { ...process.env, CLAUDE_PROJECT_DIR: root },
    },
  )
  const decision = stdout.startsWith('{')
    ? JSON.parse(stdout).hookSpecificOutput.permissionDecision
    : null
  return { status, stdout, stderr, decision }
}

const bash = (command) => ({ tool_name: 'Bash', tool_input: { command }, cwd: root })
const edit = (path, after, before = '') => ({
  tool_name: 'Edit',
  tool_input: { file_path: join(root, path), old_string: before, new_string: after },
  cwd: root,
})

const ORDERS = {
  deny: [
    'git com|mit -m "x"',
    'cd backend && git pu|sh origin main',
    'git -C . reb|ase main',
    'git reset --ha|rd',
    'git restore backend/src/app.ts',
    'gh pr cre|ate --fill',
    'gh api -X POST repos/a/b/issues',
    'npm run normalizar:alergias -- --ap|ply',
    'npm --prefix backend run recalcular:alergenos -- --ap|ply',
    'npm run normalizar:alergias -- --restaurar copia.json',
    'npx wrangler dep|loy',
    'npx vercel --prod',
  ],
  ask: ['npm run normalizar:alergias', 'npm run seed:masivo', 'npm run pruebas:ui'],
  free: [
    'git status',
    'git diff HEAD~1',
    'git switch -c rama',
    'git restore --staged a.ts',
    'gh pr view 54',
    'npm test',
    'npm run lint',
    'echo "git push"',
  ],
}

for (const [expected, commands] of Object.entries(ORDERS)) {
  for (const command of commands.map((text) => text.replace('|', ''))) {
    test(`órdenes · ${expected} · ${command}`, () => {
      const { decision, status } = run('bloquear-ordenes', bash(command))
      assert.equal(status, 0)
      assert.equal(decision, expected === 'free' ? null : expected)
    })
  }
}

const PROTECTED = [
  bash(j('cat backend/.e', 'nv')),
  bash(j('cd frontend && cat .e', 'nv.local')),
  bash(j('echo A=1 >> backend/.e', 'nv')),
  bash('rm docs/historico/rules.md'),
  bash('rm -rf backend/respaldos'),
  edit(j('backend/.e', 'nv'), 'A=1'),
  edit('docs/historico/context.md', 'x'),
  edit('docs/diseno/stitch/x.html', 'x'),
  edit('docs/decisiones/0002-correo-por-http.md', 'Otro motivo'),
]
const ALLOWED = [
  bash('cat backend/.env.example'),
  bash('cat docs/historico/rules.md'),
  edit('backend/.env.example', 'A='),
  edit('docs/decisiones/9999-nueva.md', 'x'),
  edit('docs/decisiones/0002-correo-por-http.md', '**Estado:** sustituida', '**Estado:** aceptada'),
  edit('backend/src/app.ts', 'const a = 1'),
]
PROTECTED.forEach((payload, index) => {
  test(`intocables · bloquea ${index + 1}`, () =>
    assert.equal(run('proteger-intocables', payload).status, 2))
})
ALLOWED.forEach((payload, index) => {
  test(`intocables · deja pasar ${index + 1}`, () =>
    assert.equal(run('proteger-intocables', payload).status, 0))
})

test('secretos · bloquea claves reales', () => {
  const secrets = [
    j('mongodb', '+srv://cookr:', 'Abcdef123456', '@cluster.example.net'),
    j('AI', 'za', 'a'.repeat(35)),
    j('cloudinary', '://123456:', 'abcdefghijk', '@demo'),
    j('GOC', 'SPX-', 'a'.repeat(24)),
  ]
  for (const secret of secrets) {
    assert.equal(run('bloquear-secretos', edit('backend/src/x.ts', `const u = "${secret}"`)).status, 2)
  }
})

test('secretos · deja pasar valores de ejemplo', () => {
  for (const text of [
    j('mongodb', '+srv://<usuario>:<password>@cluster'),
    'mongodb://127.0.0.1:27017/cookr',
    'const token = session.user.backendToken',
  ]) {
    assert.equal(run('bloquear-secretos', edit('backend/src/x.ts', text)).status, 0)
  }
})

test('estilo · avisa solo de lo nuevo', () => {
  const page = 'frontend/src/app/x.tsx'
  assert.equal(findStyleIssues(page, '', '<p className="text-[#ff0000]" />').length, 1)
  assert.equal(findStyleIssues(page, '', '<p className="from-purple-500 transition-all" />').length, 2)
  assert.equal(findStyleIssues(page, '// viejo', '// viejo\nconst a = 1').length, 0)
  assert.equal(findStyleIssues('backend/src/x.ts', '', '// nuevo').length, 1)
  assert.equal(findStyleIssues('backend/src/x.ts', '', 'const u = "https://a.es"').length, 0)
  assert.equal(findStyleIssues('docs/x.md', '', 'Una solución robust').length, 1)
  assert.equal(findStyleIssues(page, '', '<p className="text-brand-texto" />').length, 0)
  assert.equal(run('revisar-estilo', edit(page, '// nota')).status, 2)
})

test('estado · imprime el punto actual', () => {
  const { stdout, status } = run('cargar-estado', {})
  assert.equal(status, 0)
  assert.match(stdout, /Estado de Cookr/)
})

test('cierre · no entra en bucle', () => {
  assert.equal(run('comprobar-backend', { stop_hook_active: true }).status, 0)
})
