'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ChefHat } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCrearRecetaStore } from '@/stores/useCrearRecetaStore'
import { detectarAlergenos } from '@/features/recetas/utils/detectarAlergenos'
import { useCrearReceta } from '@/features/recetas/hooks/useCrearReceta'
import { useFotoPexelsPreview } from '@/features/recetas/hooks/useFotoPexelsPreview'
import { useMacrosPreview } from '@/features/recetas/hooks/useMacrosPreview'
import { useModoCocina } from '@/features/recetas/hooks/useModoCocina'
import { ModoCocina } from '../detalleReceta/modoCocina'
import {
  HeroPrevisualizacion,
  CabeceraPrevisualizacion,
  MetaPrevisualizacion,
  IngredientesPrevisualizacion,
  NutricionPrevisualizacion,
  PasosPrevisualizacion,
  AlergenosPrevisualizacion,
  DivisorPrevisualizacion,
} from './previsualizacion'

export function PrevisualizacionReceta() {
  const router = useRouter()
  const { datos, fotoPreview } = useCrearRecetaStore()
  const { publicar, publicando, error } = useCrearReceta()
  const pasos = datos?.pasos.map((paso) => paso.texto) ?? []
  const cocina = useModoCocina(pasos)
  const { data: fotoPexels, isLoading: buscandoFoto } = useFotoPexelsPreview(datos?.titulo ?? '', !fotoPreview)
  const { data: macros, isLoading: calculandoMacros } = useMacrosPreview(datos?.ingredientes ?? [])

  // Captura el valor en el montaje para no re-disparar cuando limpiar() pone datos a null
  const datosAlMontar = useRef(datos)
  useEffect(() => {
    if (!datosAlMontar.current) router.replace('/crear-receta')
  }, [router])

  if (!datos) return null

  const alergenosDetectados = detectarAlergenos(datos.ingredientes.map((i) => i.nombre))

  return (
    <div className="min-h-screen bg-background">

      <HeroPrevisualizacion
        src={fotoPreview || fotoPexels?.url || null}
        alt={datos.titulo}
        credito={!fotoPreview ? fotoPexels : null}
        textoVacio={buscandoFoto ? 'Buscando foto…' : 'Sin foto'}
      >
        {/* Botón volver — glassmorphism igual que HeroReceta */}
        <button
          onClick={() => router.back()}
          aria-label="Volver al formulario"
          className="absolute top-4 left-4 z-10 h-10 w-10 flex items-center justify-center bg-white/20 backdrop-blur-md rounded-xl text-white shadow-xs active:scale-95 transition-transform"
        >
          <ArrowLeft size={20} />
        </button>
      </HeroPrevisualizacion>

      {/* ── Tarjeta contenido — misma estructura que DetalleRecetaCliente ── */}
      <div className="-mt-8 relative z-10 bg-background rounded-t-4xl">

        <CabeceraPrevisualizacion
          titulo={datos.titulo}
          descripcion={datos.descripcion}
          dietas={datos.dietas}
          dificultad={datos.dificultad}
          alergenos={alergenosDetectados}
        />

        <DivisorPrevisualizacion />

        <IngredientesPrevisualizacion
          ingredientes={datos.ingredientes}
          meta={
            <MetaPrevisualizacion
              tiempo={datos.tiempo}
              unidadTiempo={datos.unidadTiempo}
              porciones={datos.porciones}
              className="mb-5"
            />
          }
        />

        <DivisorPrevisualizacion />

        <NutricionPrevisualizacion macros={macros} calculando={calculandoMacros} />

        <DivisorPrevisualizacion />

        <PasosPrevisualizacion
          pasos={datos.pasos}
          acciones={
            <button
              type="button"
              onClick={() => cocina.cambiarAbierto(true)}
              className="flex h-11 items-center gap-2 rounded-full bg-(--brand-subtle) px-4 text-sm font-semibold text-brand-texto transition-transform active:scale-95"
            >
              <ChefHat size={18} />
              Probar el modo cocina
            </button>
          }
        />
        <ModoCocina control={cocina} pasos={pasos} ingredientes={datos.ingredientes.map((i) => ({ ...i, cantidad: Number(i.cantidad) }))} factor={1} />

        {alergenosDetectados.length > 0 && (
          <>
            <DivisorPrevisualizacion />
            <AlergenosPrevisualizacion alergenos={alergenosDetectados} />
          </>
        )}

        {/* Botones — al final del contenido, sin fixed */}
        <div className="flex gap-3 px-5 pt-4 pb-8">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex-1 h-12 rounded-xl font-bold"
          >
            ← Seguir editando
          </Button>
          <Button
            onClick={() => {
              if (!fotoPreview && fotoPexels) {
                publicar({
                  url: fotoPexels.url,
                  fotografo: fotoPexels.fotografo,
                  urlFoto: fotoPexels.urlFoto,
                  urlPerfil: fotoPexels.urlPerfil
                })
              } else {
                publicar()
              }
            }}
            disabled={publicando}
            className="flex-1 h-12 rounded-xl bg-brand text-brand-foreground font-bold"
          >
            {publicando ? 'Publicando...' : 'Publicar receta'}
          </Button>
        </div>
        {error && (
          <p className="text-xs text-destructive text-center px-5 pb-6">{error}</p>
        )}
      </div>
    </div>
  )
}
