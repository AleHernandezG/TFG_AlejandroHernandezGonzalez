import { SearchX, RotateCcw } from 'lucide-react'

interface Props {
  query: string
  sugerencias: string[]
  onLimpiar: () => void
  onSugerencia: (s: string) => void
}

export function EstadoVacioDiscover({ query, sugerencias, onLimpiar, onSugerencia }: Props) {
  return (
    <div className="flex flex-col items-center px-5 pt-10 pb-6 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-(--warm-bg-accent)">
        <SearchX size={32} className="text-muted-foreground" />
      </div>

      <h2 className="mb-2 text-xl font-extrabold text-foreground">
        Sin resultados
      </h2>
      <p className="mb-8 text-sm text-muted-foreground leading-relaxed max-w-xs">
        {query ? (
          <>
            No hay recetas para{' '}
            <span className="font-semibold text-brand-texto">«{query}»</span> con los filtros que
            tienes puestos.
          </>
        ) : (
          'Ninguna receta cumple todos los filtros a la vez.'
        )}
      </p>

      <button
        onClick={onLimpiar}
        className="mb-10 flex items-center gap-2 rounded-2xl bg-brand px-8 py-3.5 text-sm font-bold text-brand-foreground"
      >
        <RotateCcw size={15} />
        Quitar búsqueda y filtros
      </button>

      <p className="mb-4 text-sm font-semibold text-muted-foreground">
        Sugerencias populares
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {sugerencias.map((s) => (
          <button
            key={s}
            onClick={() => onSugerencia(s)}
            className="rounded-full bg-(--warm-bg-accent) px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-brand/10 hover:text-brand-texto"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}
