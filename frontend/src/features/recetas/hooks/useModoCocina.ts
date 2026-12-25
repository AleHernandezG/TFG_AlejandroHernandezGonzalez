'use client'

import { useCallback, useEffect, useState } from 'react'

export function useModoCocina(pasos: string[]) {
  const [abierto, setAbierto] = useState(false)
  const [paso, setPaso] = useState(0)
  const [leyendo, setLeyendo] = useState(false)
  const [vozDisponible, setVozDisponible] = useState(false)

  useEffect(() => {
    setVozDisponible('speechSynthesis' in window)
  }, [])

  const texto = pasos[paso] ?? ''
  const total = pasos.length

  useEffect(() => {
    if (!abierto || !leyendo) return

    let vigente = true
    const lectura = new SpeechSynthesisUtterance(`Paso ${paso + 1}. ${texto}`)
    lectura.lang = 'es-ES'
    lectura.rate = 0.9
    lectura.onend = () => {
      if (!vigente) return
      if (paso < total - 1) setPaso(paso + 1)
      else setLeyendo(false)
    }
    window.speechSynthesis.speak(lectura)

    return () => {
      vigente = false
      window.speechSynthesis.cancel()
    }
  }, [abierto, leyendo, paso, texto, total])

  const irA = useCallback(
    (indice: number) => setPaso(Math.min(Math.max(indice, 0), total - 1)),
    [total]
  )

  const cambiarAbierto = useCallback((valor: boolean) => {
    setAbierto(valor)
    if (!valor) setLeyendo(false)
  }, [])

  const alternarLectura = useCallback(() => setLeyendo((previo) => !previo), [])

  return { abierto, cambiarAbierto, paso, irA, leyendo, alternarLectura, vozDisponible }
}
