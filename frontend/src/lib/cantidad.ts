const FRACCIONES: [number, string][] = [
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [1 / 2, '½'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
]

const UNIDADES_DE_PESO_O_VOLUMEN = new Set(['g', 'gr', 'kg', 'mg', 'ml', 'cl', 'dl', 'l'])
const UNIDADES_SIN_CANTIDAD = new Set(['al gusto', 'c/n', 'cantidad necesaria'])
const MARGEN_FRACCION = 0.04

function conDecimales(valor: number): string {
  const decimales = valor < 1 ? 2 : valor < 10 ? 1 : 0
  return new Intl.NumberFormat('es-ES', { maximumFractionDigits: decimales }).format(valor)
}

function conFraccion(valor: number): string {
  const entero = Math.floor(valor)
  const resto = valor - entero
  if (resto < MARGEN_FRACCION && entero > 0) return String(entero)
  if (1 - resto < MARGEN_FRACCION) return String(entero + 1)
  const cercana = FRACCIONES.find(([decimal]) => Math.abs(decimal - resto) < MARGEN_FRACCION)
  if (!cercana) return conDecimales(valor)
  return entero > 0 ? `${entero} ${cercana[1]}` : cercana[1]
}

export function formatearCantidad(cantidad: number, unidad: string, factor = 1): string {
  const medida = unidad.trim()
  const clave = medida.toLowerCase()
  if (UNIDADES_SIN_CANTIDAD.has(clave)) return medida

  const total = cantidad * factor
  if (!Number.isFinite(total) || total <= 0) return 'al gusto'

  const numero = UNIDADES_DE_PESO_O_VOLUMEN.has(clave) ? conDecimales(total) : conFraccion(total)
  return `${numero} ${medida}`.trim()
}
