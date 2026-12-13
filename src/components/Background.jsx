import { useEffect, useRef } from 'react'

/** Décor « monde des développeurs » : Terre, étoiles, données et conteneurs. */
export default function Background() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    let controller = null
    let cancelled = false
    let idleId = 0

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const compact = window.matchMedia('(max-width: 860px)').matches

    const boot = () => {
      if (cancelled) return

      // Sans WebGL, on garde simplement les halos et la grille.
      const probe = document.createElement('canvas')
      const gl = probe.getContext('webgl2') || probe.getContext('webgl')
      if (!gl) {
        canvas.style.display = 'none'
        return
      }
      // Libère le contexte de test (le navigateur limite leur nombre).
      gl.getExtension('WEBGL_lose_context')?.loseContext()

      import('../lib/world')
        .then(({ createWorld }) => createWorld({ canvas, reducedMotion: reduceMotion, compact }))
        .then((instance) => {
          if (cancelled) instance.dispose()
          else controller = instance
        })
        .catch((error) => {
          // Décor facultatif : en cas d'échec, on garde les halos + la grille.
          canvas.style.display = 'none'
          if (import.meta.env.DEV) console.warn('Décor 3D indisponible :', error)
        })
    }

    // La scène démarre après le premier rendu : le contenu passe en premier.
    const schedule =
      typeof window.requestIdleCallback === 'function'
        ? (fn) => window.requestIdleCallback(fn, { timeout: 1800 })
        : (fn) => window.setTimeout(fn, 400)
    idleId = schedule(boot)

    return () => {
      cancelled = true
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId)
      else window.clearTimeout(idleId)
      controller?.dispose()
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="absolute -left-40 -top-32 h-[30rem] w-[30rem] rounded-full bg-blue-300/30 blur-[110px] dark:bg-blue-400/12" />
      <div className="absolute -right-40 top-1/4 h-[28rem] w-[28rem] rounded-full bg-cyan-300/25 blur-[110px] dark:bg-cyan-500/10" />
      <div className="absolute bottom-0 left-1/3 h-[26rem] w-[26rem] rounded-full bg-indigo-300/20 blur-[120px] dark:bg-indigo-600/10" />
      <canvas ref={canvasRef} className="world-canvas" />
      <div className="absolute inset-0 bg-grid opacity-40 dark:opacity-30" />
    </div>
  )
}
