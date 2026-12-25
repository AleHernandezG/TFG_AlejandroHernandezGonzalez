#!/usr/bin/env node
import { basename } from 'node:path'

import { isTerminal, readPayload } from './lib/payload.mjs'

const SECRET_SHAPES = [
  { name: 'una clave de API de Google', pattern: /\bAIza[0-9A-Za-z_-]{35}/ },
  { name: 'un secreto de cliente de Google', pattern: /\bGOCSPX-[A-Za-z0-9_-]{20,}/ },
  { name: 'una clave privada', pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'una clave de AWS', pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'un token de GitHub', pattern: /\bgh[pousr]_[A-Za-z0-9]{36,}\b/ },
  {
    name: 'una conexión a MongoDB con su contraseña',
    pattern: /\bmongodb(?:\+srv)?:\/\/[^\s:@/]+:(?![[<*${])[^\s@]{6,}@/i,
  },
  {
    name: 'una URL de Cloudinary con su secreto',
    pattern: /\bcloudinary:\/\/\d+:(?![[<*${])[^\s@]{8,}@/i,
  },
]
const HAND_ASSIGNED_KEY = {
  name: 'una clave asignada a mano',
  pattern:
    /\b(api[_-]?key|secret|token|password|service[_-]?role)\b["']?\s*[:=]\s*["'][^"'\s]{16,}["']/i,
}
const FILES_WITHOUT_SECRETS_CHECK = new Set(['.env.example'])

function findSecret(texts, shapes) {
  const shape = shapes.find(({ pattern }) => texts.some((text) => pattern.test(text)))
  return shape?.name ?? null
}

const payload = readPayload()
if (!payload) process.exit(0)

const toolInput = payload.tool_input ?? {}
const fromTerminal = isTerminal(payload)
const filePath = typeof toolInput.file_path === 'string' ? toolInput.file_path : ''
if (FILES_WITHOUT_SECRETS_CHECK.has(basename(filePath))) process.exit(0)

const texts = (
  fromTerminal
    ? [toolInput.command]
    : [
        toolInput.content,
        toolInput.new_string,
        ...(toolInput.edits ?? []).map((edit) => edit?.new_string),
      ]
).filter((text) => typeof text === 'string')

const found = findSecret(
  texts,
  fromTerminal ? SECRET_SHAPES : [...SECRET_SHAPES, HAND_ASSIGNED_KEY],
)
if (found) {
  const where = fromTerminal ? 'la orden' : `lo que ibas a escribir en ${filePath}`
  process.stderr.write(
    `Bloqueado: ${where} parece contener ${found}. ` +
      'Los secretos viven en los .env, que la sesión no lee ni escribe. El código los lee de process.env ' +
      'y ' +
      'en tests y fixtures va un valor falso corto y evidente, como "test-key".\n',
  )
  process.exit(2)
}
process.exit(0)
