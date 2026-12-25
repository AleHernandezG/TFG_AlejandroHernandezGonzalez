'use client'

import { ChefHat } from 'lucide-react'
import { useModoCocina } from '../../hooks/useModoCocina'
import type { Ingrediente } from '../../types/receta.types'
import { ModoCocina } from './modoCocina'

type Props = {
  pasos: string[]
  ingredientes: Ingrediente[]
  factor: number
}

export function PasosReceta({ pasos, ingredientes, factor }: Props) {
  const control = useModoCocina(pasos)

  return (
    <section className="px-5 pt-6 pb-4">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-xl font-extrabold text-foreground">Pasos</h2>
        {pasos.length > 0 && (
          <button
            type="button"
            onClick={() => control.cambiarAbierto(true)}
            className="flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-bold text-brand-foreground transition-transform active:scale-95"
          >
            <ChefHat size={18} />
            Cocinar
          </button>
        )}
      </div>

      <ol className="divide-y divide-border/40">
        {pasos.map((paso, i) => (
          <li key={i} className="flex gap-4 py-5">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-(--brand-subtle) text-sm font-bold text-brand-texto"
            >
              {i + 1}
            </span>
            <p className="pt-0.5 text-base leading-relaxed text-foreground/85">{paso}</p>
          </li>
        ))}
      </ol>

      {pasos.length > 0 && (
        <ModoCocina control={control} pasos={pasos} ingredientes={ingredientes} factor={factor} />
      )}
    </section>
  )
}
