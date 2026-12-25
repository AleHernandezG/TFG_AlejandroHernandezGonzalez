import { Fragment, type ReactNode } from 'react'
import type { PasoPrevisualizado } from './tipos'

interface Props {
  pasos: PasoPrevisualizado[]
  acciones?: ReactNode
}

export function PasosPrevisualizacion({ pasos, acciones }: Props) {
  return (
    <section className="px-5 pt-6 pb-4">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-extrabold text-foreground">
          Pasos ({pasos.length})
        </h2>
        {acciones}
      </div>

      <ol className="list-none p-0 m-0">
        {pasos.map((paso, i) => (
          <Fragment key={i}>
            {i > 0 && <div className="h-px bg-border/40" />}
            <li className="flex gap-4 py-5">
              <div className="shrink-0 h-8 w-8 flex items-center justify-center rounded-full font-black text-sm border bg-(--brand-subtle) text-brand-texto border-brand/20">
                {i + 1}
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed pt-0.5">{paso.texto}</p>
            </li>
          </Fragment>
        ))}
      </ol>
    </section>
  )
}
