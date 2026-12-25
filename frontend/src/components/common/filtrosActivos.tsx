'use client'

import Link from 'next/link'
import { X } from 'lucide-react'
import { ALERGENOS_OPCIONES, DIETAS_OPCIONES } from '@/config/opcionesUsuario'
import { useMiPerfil } from '@/features/perfil/hooks/usePerfil'
import type { FiltrosAvanzados } from '@/features/recetas/types/receta.types'
import { cn } from '@/lib/utils'

interface Props {
  filtros: FiltrosAvanzados
  onChange: (filtros: FiltrosAvanzados) => void
  className?: string
}

const nombreAlergeno = (id: string) =>
  (ALERGENOS_OPCIONES.find((opcion) => opcion.id === id)?.label ?? id).toLowerCase()
const nombreDieta = (id: string) => DIETAS_OPCIONES.find((opcion) => opcion.id === id)?.label ?? id
const enumerar = new Intl.ListFormat('es', { type: 'conjunction' })

export function FiltrosActivos({ filtros, onChange, className }: Props) {
  const { data: perfil } = useMiPerfil()
  const alergenosDelPerfil = perfil?.alergias ?? []

  const chips = [
    ...filtros.dietas.map((id) => ({ grupo: 'dietas' as const, id, texto: nombreDieta(id) })),
    ...filtros.dificultad.map((id) => ({
      grupo: 'dificultad' as const,
      id,
      texto: `Dificultad: ${id.toLowerCase()}`,
    })),
    ...filtros.alergenos
      .filter((id) => !alergenosDelPerfil.includes(id))
      .map((id) => ({ grupo: 'alergenos' as const, id, texto: `Sin ${nombreAlergeno(id)}` })),
  ]

  if (chips.length === 0 && alergenosDelPerfil.length === 0) return null

  function quitar(grupo: keyof FiltrosAvanzados, id: string) {
    onChange({ ...filtros, [grupo]: filtros[grupo].filter((valor) => valor !== id) })
  }

  return (
    <div className={cn('space-y-2 px-4 pb-3', className)}>
      {alergenosDelPerfil.length > 0 && (
        <p className="text-sm text-muted-foreground">
          Ocultamos las recetas con {enumerar.format(alergenosDelPerfil.map(nombreAlergeno))}, según{' '}
          <Link
            href="/perfil"
            className="font-semibold text-brand-texto underline underline-offset-2"
          >
            tu perfil
          </Link>
          .
        </p>
      )}
      {chips.length > 0 && (
        <ul className="flex flex-wrap items-center gap-2" aria-label="Filtros aplicados">
          {chips.map(({ grupo, id, texto }) => (
            <li key={`${grupo}-${id}`}>
              <button
                type="button"
                onClick={() => quitar(grupo, id)}
                aria-label={`Quitar el filtro ${texto}`}
                className="flex h-9 items-center gap-1.5 rounded-full bg-brand/10 pr-2.5 pl-3.5 text-sm font-medium text-brand-texto transition-colors hover:bg-brand/20"
              >
                {texto}
                <X size={14} />
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => onChange({ dietas: [], alergenos: [], dificultad: [] })}
              className="h-9 px-2 text-sm font-semibold text-muted-foreground underline underline-offset-2 hover:text-foreground"
            >
              Limpiar todo
            </button>
          </li>
        </ul>
      )}
    </div>
  )
}
