'use client'

import { useEffect, useState } from 'react'

export function usePantallaEncendida(activa: boolean): boolean {
  const [encendida, setEncendida] = useState(false)

  useEffect(() => {
    if (!activa || !('wakeLock' in navigator)) return

    let bloqueo: WakeLockSentinel | null = null
    let cancelado = false

    async function pedir() {
      if (document.visibilityState !== 'visible') return
      try {
        const nuevo = await navigator.wakeLock.request('screen')
        if (cancelado) {
          await nuevo.release()
          return
        }
        bloqueo = nuevo
        nuevo.addEventListener('release', () => {
          if (!cancelado) setEncendida(false)
        })
        setEncendida(true)
      } catch {
        if (!cancelado) setEncendida(false)
      }
    }

    pedir()
    document.addEventListener('visibilitychange', pedir)

    return () => {
      cancelado = true
      document.removeEventListener('visibilitychange', pedir)
      bloqueo?.release().catch(() => undefined)
      setEncendida(false)
    }
  }, [activa])

  return encendida
}
