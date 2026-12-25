'use client'

import { useState, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight, ListChecks, Volume2, VolumeX, X } from 'lucide-react'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { usePantallaEncendida } from '@/hooks/usePantallaEncendida'
import { formatearCantidad } from '@/lib/cantidad'
import { cn } from '@/lib/utils'
import type { useModoCocina } from '../../hooks/useModoCocina'
import type { Ingrediente } from '../../types/receta.types'

type Props = {
  control: ReturnType<typeof useModoCocina>
  pasos: string[]
  ingredientes: Ingrediente[]
  factor: number
}

const BOTON_SECUNDARIO =
  'flex h-12 items-center justify-center gap-2 rounded-full bg-muted px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted/70'

export function ModoCocina({ control, pasos, ingredientes, factor }: Props) {
  const { abierto, cambiarAbierto, paso, irA, leyendo, alternarLectura, vozDisponible } = control
  const [verIngredientes, setVerIngredientes] = useState(false)
  const pantallaEncendida = usePantallaEncendida(abierto)
  const ultimo = paso === pasos.length - 1

  function moverConTeclado(evento: KeyboardEvent) {
    if (evento.key === 'ArrowRight') irA(paso + 1)
    if (evento.key === 'ArrowLeft') irA(paso - 1)
  }

  return (
    <Dialog open={abierto} onOpenChange={cambiarAbierto}>
      <DialogContent
        showCloseButton={false}
        onKeyDown={moverConTeclado}
        className="flex h-dvh max-w-none flex-col gap-0 rounded-none p-0 sm:max-w-none"
      >
        <div className="flex items-center justify-between gap-3 px-5 pt-4">
          <div>
            <DialogTitle className="text-base font-bold">
              Paso {paso + 1} de {pasos.length}
            </DialogTitle>
            <DialogDescription className="text-sm">
              {pantallaEncendida ? 'La pantalla no se apagará' : 'Modo cocina'}
            </DialogDescription>
          </div>
          <DialogClose
            className={cn(BOTON_SECUNDARIO, 'w-12 px-0')}
            aria-label="Salir del modo cocina"
          >
            <X size={20} />
          </DialogClose>
        </div>

        <div className="mt-4 flex gap-1 px-5" aria-hidden="true">
          {pasos.map((_, i) => (
            <span
              key={i}
              className={cn('h-1 flex-1 rounded-full', i <= paso ? 'bg-brand' : 'bg-muted')}
            />
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-8">
          <div className="mx-auto max-w-3xl">
            {verIngredientes ? (
              <ul className="divide-y divide-border/60">
                {ingredientes.map((ingrediente, i) => (
                  <li key={i} className="flex justify-between gap-6 py-4 text-lg">
                    <span className="text-foreground">{ingrediente.nombre}</span>
                    <span className="shrink-0 font-semibold text-foreground">
                      {formatearCantidad(ingrediente.cantidad, ingrediente.unidad, factor)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p
                aria-live={leyendo ? 'off' : 'polite'}
                className="text-2xl leading-relaxed font-medium text-pretty text-foreground md:text-4xl md:leading-snug"
              >
                {pasos[paso]}
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-border/60 px-5 pt-4 pb-6">
          <div className="mx-auto max-w-3xl space-y-3">
            <div className="flex gap-3">
              <button
                type="button"
                aria-pressed={verIngredientes}
                onClick={() => setVerIngredientes((previo) => !previo)}
                className={cn(
                  BOTON_SECUNDARIO,
                  'flex-1',
                  verIngredientes && 'bg-brand/10 text-brand-texto'
                )}
              >
                <ListChecks size={18} />
                {verIngredientes ? 'Volver al paso' : 'Ingredientes'}
              </button>
              {vozDisponible && (
                <button
                  type="button"
                  onClick={alternarLectura}
                  className={cn(BOTON_SECUNDARIO, 'flex-1')}
                >
                  {leyendo ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  {leyendo ? 'Callar' : 'Leer en voz alta'}
                </button>
              )}
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => irA(paso - 1)}
                disabled={paso === 0}
                className={cn(BOTON_SECUNDARIO, 'h-16 flex-1 rounded-2xl disabled:opacity-40')}
              >
                <ChevronLeft size={22} />
                Anterior
              </button>
              <button
                type="button"
                onClick={() => (ultimo ? cambiarAbierto(false) : irA(paso + 1))}
                className="flex h-16 flex-[2] items-center justify-center gap-2 rounded-2xl bg-brand text-lg font-bold text-brand-foreground transition-transform active:scale-[0.98]"
              >
                {ultimo ? 'Terminar' : 'Siguiente'}
                {!ultimo && <ChevronRight size={22} />}
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
