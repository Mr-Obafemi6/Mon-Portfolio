import { useCallback, useEffect, useRef, useState } from 'react'
import { FiCheck, FiMapPin, FiRotateCcw, FiX } from 'react-icons/fi'
import 'maplibre-gl/dist/maplibre-gl.css'
import { asset } from '../lib/assets'

/** Coordonnées de Lomé (Togo). */
const LOME = [1.2255, 6.1319]
/** Centre visuel du Togo. */
const TOGO_CENTER = [0.95, 8.6]

// Couche satellite libre, sans clé API : Sentinel-2 cloudless (EOX).
const SATELLITE_TILES =
  'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'
// Modèle numérique de terrain libre (AWS Open Data, encodage terrarium).
const TERRAIN_TILES =
  'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'

const STATUS = {
  loading: { text: 'Chargement de la carte…' },
  reveal: { text: 'Le Togo apparaît en relief' },
  searching: { text: 'Recherche de la position…' },
  found: { text: 'Localisation trouvée ✓' },
  located: { text: 'Je suis ici : Lomé, Togo' },
}

function MapDialog({ onClose }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const timersRef = useRef([])
  const disposedRef = useRef(false)
  const replayRef = useRef(null)
  const closeRef = useRef(null)
  const [phase, setPhase] = useState('loading')
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  const later = useCallback((fn, delay) => {
    const id = window.setTimeout(() => {
      if (!disposedRef.current) fn()
    }, delay)
    timersRef.current.push(id)
  }, [])

  // Verrouille le défilement, gère Échap et le focus.
  useEffect(() => {
    const previous = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    closeRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      if (previous instanceof HTMLElement) previous.focus?.()
    }
  }, [onClose])

  useEffect(() => {
    disposedRef.current = false
    let cancelled = false
    let loadTimer = 0

    const buildMap = async () => {
      try {
        const response = await fetch(asset('geo/togo.geojson'))
        if (!response.ok) throw new Error('Frontière du Togo indisponible')
        const togo = await response.json()

        const maplibregl = (await import('maplibre-gl')).default
        if (cancelled || !containerRef.current) return

        const map = new maplibregl.Map({
          container: containerRef.current,
          style: {
            version: 8,
            sources: {
              satellite: {
                type: 'raster',
                tiles: [SATELLITE_TILES],
                tileSize: 256,
                maxzoom: 13,
                attribution: 'Sentinel-2 cloudless — EOX IT Services (Copernicus)',
              },
              terrain: {
                type: 'raster-dem',
                tiles: [TERRAIN_TILES],
                tileSize: 256,
                maxzoom: 14,
                encoding: 'terrarium',
                attribution: 'AWS Terrain Tiles (Terrarium)',
              },
              togo: { type: 'geojson', data: togo },
            },
            layers: [
              {
                id: 'background',
                type: 'background',
                paint: { 'background-color': '#040c1c' },
              },
              {
                id: 'satellite',
                type: 'raster',
                source: 'satellite',
                paint: { 'raster-opacity': 1 },
              },
              {
                id: 'hillshade',
                type: 'hillshade',
                source: 'terrain',
                paint: {
                  'hillshade-illumination-direction': 315,
                  'hillshade-exaggeration': 0.55,
                  'hillshade-shadow-color': '#040c1c',
                  'hillshade-highlight-color': '#f8fafc',
                  'hillshade-accent-color': '#0b1f4d',
                },
              },
              {
                id: 'togo-fill',
                type: 'fill',
                source: 'togo',
                paint: {
                  'fill-color': '#0b1f4d',
                  'fill-opacity': 0,
                  'fill-opacity-transition': { duration: 1400, delay: 0 },
                },
              },
              {
                id: 'togo-line',
                type: 'line',
                source: 'togo',
                paint: {
                  'line-color': '#60a5fa',
                  'line-width': 2,
                  'line-blur': 0.4,
                  'line-opacity': 0,
                  'line-opacity-transition': { duration: 1200, delay: 0 },
                },
              },
            ],
            terrain: { source: 'terrain', exaggeration: 8 },
          },
          center: TOGO_CENTER,
          zoom: 5.3,
          pitch: 0,
          bearing: 0,
          maxPitch: 78,
          attributionControl: false,
          fadeDuration: 200,
        })

        mapRef.current = map

        const applyTerrain = (exaggeration) => {
          try {
            map.setTerrain({ source: 'terrain', exaggeration })
          } catch (terrainError) {
            // Certains navigateurs sans WebGL ne gèrent pas le relief 3D.
          }
        }

        const addPin = () => {
          if (markerRef.current || cancelled) return
          const element = document.createElement('div')
          element.className = 'map-pin'
          element.innerHTML =
            '<span class="map-pin-ring"></span><span class="map-pin-ring map-pin-ring--2"></span><span class="map-pin-dot"></span><span class="map-pin-label">Je suis ici : Lomé, Togo</span>'
          markerRef.current = new maplibregl.Marker({ element, anchor: 'center' })
            .setLngLat(LOME)
            .addTo(map)
        }

        const playSequence = () => {
          clearTimers()
          setError(false)
          setPhase('reveal')
          markerRef.current?.remove()
          markerRef.current = null

          applyTerrain(8)
          map.easeTo({
            center: TOGO_CENTER,
            zoom: 6.1,
            pitch: 42,
            bearing: -9,
            duration: 2400,
            essential: true,
          })
          map.setPaintProperty('togo-fill', 'fill-opacity', 0.16)
          map.setPaintProperty('togo-line', 'line-opacity', 1)

          later(() => setPhase('searching'), 1500)
          later(() => setPhase('found'), 3800)
          later(() => {
            setPhase('located')
            applyTerrain(2)
            map.flyTo({
              center: LOME,
              zoom: 12.4,
              pitch: 58,
              bearing: -18,
              duration: 3200,
              essential: true,
            })
            addPin()
          }, 4700)
        }

        replayRef.current = playSequence

        loadTimer = window.setTimeout(() => {
          if (!cancelled) setError(true)
        }, 22000)

        map.once('load', () => {
          window.clearTimeout(loadTimer)
          if (cancelled) return
          map.resize()
          playSequence()
        })

        map.on('error', () => {
          // Les tuiles manquantes ne doivent pas bloquer l'expérience.
        })
      } catch (mapError) {
        if (!cancelled) {
          console.error('Carte indisponible :', mapError)
          setError(true)
        }
      }
    }

    buildMap()

    return () => {
      cancelled = true
      disposedRef.current = true
      window.clearTimeout(loadTimer)
      clearTimers()
      markerRef.current?.remove()
      markerRef.current = null
      mapRef.current?.remove()
      mapRef.current = null
      replayRef.current = null
    }
  }, [attempt, clearTimers, later])

  const handleReplay = () => {
    if (replayRef.current) {
      replayRef.current()
      return
    }
    setPhase('loading')
    setError(false)
    setAttempt((value) => value + 1)
  }

  const status = STATUS[phase] ?? STATUS.loading

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Carte de localisation — Lomé, Togo"
      className="no-print fixed inset-0 z-[100] flex flex-col bg-[#040c1c]"
    >
      <div className="relative flex-1 overflow-hidden">
        <div className="absolute inset-0">
          <div ref={containerRef} className="map-stage" aria-hidden="true" />
        </div>

        {/* En-tête */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-[#040c1c]/90 via-[#040c1c]/45 to-transparent p-3 pb-10 sm:p-5">
          <div className="mx-auto flex w-full max-w-5xl items-start justify-between gap-4">
            <div className="pointer-events-auto rounded-2xl border border-white/15 bg-[#081736]/70 px-4 py-2.5 text-white shadow-xl backdrop-blur-xl">
              <p className="flex items-center gap-2 text-sm font-bold tracking-tight sm:text-base">
                <FiMapPin aria-hidden="true" className="text-[#60a5fa]" />
                Découvrir mon adresse
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[#93c5fd] sm:text-xs">
                Lomé, Togo · carte satellite interactive
              </p>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Fermer la carte"
              className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#081736]/80 text-lg text-white shadow-xl backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-[#60a5fa]/60 hover:text-[#60a5fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60a5fa]"
            >
              <FiX aria-hidden="true" />
            </button>
          </div>
        </div>

        {error && (
          <div className="absolute inset-0 z-30 grid place-items-center bg-[#040c1c]/80 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#081736]/95 p-6 text-center text-white shadow-2xl">
              <p className="text-base font-bold">La carte n’a pas pu se charger</p>
              <p className="mt-2 text-sm leading-relaxed text-[#bfdbfe]">
                Vérifie ta connexion internet, puis réessaie. Les images satellite et le relief
                proviennent de services publics externes.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#60a5fa] px-4 py-2 text-sm font-semibold text-[#040c1c] transition hover:-translate-y-0.5 hover:bg-white"
                >
                  <FiRotateCcw aria-hidden="true" />
                  Réessayer
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Statut + commandes + sources */}
        <div className="absolute inset-x-0 bottom-0 z-20 p-3 sm:p-5">
          <div className="mx-auto w-full max-w-2xl rounded-2xl border border-white/15 bg-[#081736]/88 p-3 text-white shadow-2xl backdrop-blur-xl sm:p-4">
            <div className="flex min-h-7 items-center gap-3" aria-live="polite">
              {phase === 'searching' ? (
                <span className="map-radar" aria-hidden="true" />
              ) : phase === 'found' || phase === 'located' ? (
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#60a5fa] text-[#040c1c]">
                  <FiCheck aria-hidden="true" className="text-sm" />
                </span>
              ) : phase === 'loading' ? (
                <span
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-white/25 border-t-[#60a5fa]"
                />
              ) : (
                <FiMapPin aria-hidden="true" className="shrink-0 text-[#60a5fa]" />
              )}
              <p className="text-sm font-semibold tracking-tight sm:text-base">{status.text}</p>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:border-[#60a5fa]/60 hover:text-[#60a5fa]"
              >
                <FiRotateCcw aria-hidden="true" />
                Rejouer
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:border-[#60a5fa]/60 hover:text-[#60a5fa]"
              >
                <FiX aria-hidden="true" />
                Fermer
              </button>
              <p className="ml-auto max-w-full text-[10px] leading-snug text-[#93c5fd] sm:text-[11px]">
                Sources : Sentinel-2 cloudless © EOX IT Services (Copernicus) · Relief : AWS
                Terrain Tiles · Frontière : geoBoundaries
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Fenêtre plein écran « Découvrir mon adresse » (carte satellite de Lomé). */
export default function AddressMap({ open, onClose }) {
  if (!open) return null
  return <MapDialog onClose={onClose} />
}
