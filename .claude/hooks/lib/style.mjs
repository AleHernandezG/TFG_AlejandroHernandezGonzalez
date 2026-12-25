const CODE = /^(frontend|backend|gemini-proxy|\.claude|scripts)\/.*\.(ts|tsx|js|mjs|cjs)$/
const INTERFACE = /^frontend\/src\/.*\.(tsx|css)$/
const PROSE = /(^|\/)[^/]+\.(md|tsx)$/

const COMMENT = /^\s*(\/\/(?!\s*(@ts-|eslint-|prettier-))|\/\*(?!\s*(eslint-|prettier-))|\{\/\*)/

const INTERFACE_RULES = [
  {
    pattern: /(?:bg|text|border|from|via|to|ring|fill|stroke|shadow)-\[#[0-9a-f]{3,8}\]/i,
    message: 'Color a mano. Usa un token de globals.css (brand, warm-bg, muted, border).',
  },
  {
    pattern: /\b(?:from|via|to)-(?:purple|violet|indigo|fuchsia)-\d+/,
    message: 'Degradado morado: es la marca de fábrica de una interfaz generada y no es la paleta de Cookr.',
  },
  {
    pattern: /\btext-\[(?:[0-9]|10)px\]/,
    message: 'Texto por debajo de 11 px: no se lee con las manos en la cocina.',
  },
  {
    pattern: /\btransition-all\b/,
    message: 'transition-all anima de más. Nombra la propiedad: transition-colors, transition-transform u opacity.',
  },
  {
    pattern: /\boutline-none\b(?![^"'`]*focus-visible:)/,
    message: 'outline-none sin focus-visible deja sin foco a quien navega con teclado.',
  },
]

const EMPTY_PHRASES =
  /\b(delve|leverag\w*|tapestry|seamless\w*|robust|groundbreaking|furthermore|moreover|additionally|it's worth noting|cabe destacar|es importante mencionar|en el panorama actual|lleva tu cocina al siguiente nivel|experiencia única|todo en un solo lugar)\b/i

function addedLines(before, after) {
  const known = new Set(before.split(/\r?\n/).map((line) => line.trim()))
  return after.split(/\r?\n/).filter((line) => line.trim() && !known.has(line.trim()))
}

export function findStyleIssues(path, before, after) {
  const lines = addedLines(before, after)
  const issues = []
  if (CODE.test(path) && lines.some((line) => COMMENT.test(line))) {
    issues.push('Has añadido comentarios. En este repo los escribe solo quien lo mantiene.')
  }
  if (INTERFACE.test(path)) {
    for (const { pattern, message } of INTERFACE_RULES) {
      if (lines.some((line) => pattern.test(line))) issues.push(message)
    }
  }
  if (PROSE.test(path) && !path.startsWith('.claude/')) {
    const phrase = lines.map((line) => line.match(EMPTY_PHRASES)?.[0]).find(Boolean)
    if (phrase) issues.push(`Frase de relleno: «${phrase}». Di qué hace o quítala.`)
  }
  return issues
}
