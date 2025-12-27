import { useEffect, useMemo, useRef, useState } from 'react'
import Globe, { type GlobeMethods } from 'react-globe.gl'
import type { Country, CountryFeature } from '../types'

export type GlobeViewProps = {
  countries: Country[]
  selectedIso?: string | null
  highlightIso?: string | null
  showCapitals: boolean
  showCapitalLabels: boolean
  countryLabelMode: 'hover' | 'always' | 'hidden'
  labelSizeScale?: number
  showControls?: boolean
  onCountryClick?: (iso2: string) => void
  globeRef?: React.MutableRefObject<GlobeMethods | undefined>
}

type LabelDatum = {
  lat: number
  lng: number
  text: string
  kind: 'country' | 'capital'
}

type CapitalPoint = {
  iso2: string
  lat: number
  lng: number
  name: string
}

const POLYGON_ALTITUDE_BASE = 0.0075
const POLYGON_ALTITUDE_SELECTED = 0.025
const POLYGON_ALTITUDE_HIGHLIGHT = 0.04

const GlobeView = ({
  countries,
  selectedIso,
  highlightIso,
  showCapitals,
  showCapitalLabels,
  countryLabelMode,
  labelSizeScale = 1,
  showControls = false,
  onCountryClick,
  globeRef,
}: GlobeViewProps) => {
  const [ready, setReady] = useState(false)
  const [currentAltitude, setCurrentAltitude] = useState(2)
  const lastAltitude = useRef(2)
  const baseAltitude = 2
  const altitudeScale = (1 + currentAltitude) / (1 + baseAltitude)
  const labelScale = altitudeScale * labelSizeScale
  const hoverLabelFontSize = Math.round(12 * labelSizeScale)

  useEffect(() => {
    if (!globeRef?.current) return
    globeRef.current.pointOfView({ lat: 20, lng: 0, altitude: 2 })
    const renderer = globeRef.current.renderer?.()
    if (renderer) {
      renderer.setPixelRatio(1)
    }
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [globeRef])

  useEffect(() => {
    if (!globeRef?.current) return
    const updateAltitude = () => {
      const nextAltitude = globeRef.current?.pointOfView()?.altitude ?? baseAltitude
      if (Math.abs(nextAltitude - lastAltitude.current) < 0.01) return
      lastAltitude.current = nextAltitude
      setCurrentAltitude(nextAltitude)
    }

    updateAltitude()
    const controls = globeRef.current?.controls?.()
    if (!controls) return

    let frame = 0
    const handleChange = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        updateAltitude()
      })
    }

    controls.addEventListener('change', handleChange)
    return () => {
      controls.removeEventListener('change', handleChange)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [globeRef, baseAltitude])

  const handleZoom = (delta: number) => {
    const current = globeRef?.current?.pointOfView()
    if (!current) return
    const nextAltitude = Math.min(3, Math.max(0.8, (current.altitude ?? 2) + delta))
    globeRef?.current?.pointOfView({ altitude: nextAltitude }, 300)
  }

  const handleRotate = (delta: number) => {
    const current = globeRef?.current?.pointOfView()
    if (!current) return
    globeRef?.current?.pointOfView(
      {
        lat: current.lat ?? 0,
        lng: (current.lng ?? 0) + delta,
        altitude: current.altitude ?? 2,
      },
      300,
    )
  }

  const handleReset = () => {
    globeRef?.current?.pointOfView({ lat: 20, lng: 0, altitude: 2 }, 500)
  }

  const polygons = useMemo<CountryFeature[]>(
    () => countries.map((country) => country.feature),
    [countries],
  )

  const capitalPoints = useMemo<CapitalPoint[]>(() => {
    if (!showCapitals) return []
    return countries
      .filter((country) => country.capital)
      .map((country) => ({
        iso2: country.iso2,
        lat: country.capital?.lat ?? 0,
        lng: country.capital?.lon ?? 0,
        name: country.capital?.name ?? '',
      }))
  }, [countries, showCapitals])

  const labelsData = useMemo(() => {
    const labels: LabelDatum[] = []
    if (countryLabelMode === 'always') {
      countries.forEach((country) => {
        labels.push({
          lat: country.centroid.lat,
          lng: country.centroid.lon,
          text: country.name,
          kind: 'country',
        })
      })
    }
    if (showCapitalLabels && showCapitals) {
      capitalPoints.forEach((point) => {
        labels.push({
          lat: point.lat,
          lng: point.lng,
          text: point.name,
          kind: 'capital',
        })
      })
    }
    return labels
  }, [countries, countryLabelMode, showCapitals, showCapitalLabels, capitalPoints])

  return (
    <div className="relative h-full w-full min-h-[420px] overflow-hidden rounded-3xl border border-ink-800 bg-ink-950/60 lg:min-h-[640px]">
      {!ready && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-ink-950/80">
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-sand-200">
            <span className="h-3 w-3 animate-pulse rounded-full bg-glow-500" />
            Loading globe
          </div>
        </div>
      )}
      <Globe
        ref={globeRef}
        globeImageUrl="/textures/earth-blue-marble.jpg"
        backgroundImageUrl="/textures/night-sky.png"
        atmosphereColor="#22d3ee"
        atmosphereAltitude={0.2}
        polygonsData={polygons}
        polygonAltitude={(feature) => {
          const iso2 = (feature as CountryFeature).properties?.iso2
          if (iso2 && iso2 === highlightIso) return POLYGON_ALTITUDE_HIGHLIGHT
          if (iso2 && iso2 === selectedIso) return POLYGON_ALTITUDE_SELECTED
          return POLYGON_ALTITUDE_BASE
        }}
        polygonCapColor={(feature) => {
          const iso2 = (feature as CountryFeature).properties?.iso2
          if (iso2 && iso2 === highlightIso) return 'rgba(34, 211, 238, 0.85)'
          if (iso2 && iso2 === selectedIso) return 'rgba(244, 241, 236, 0.75)'
          return 'rgba(17, 24, 39, 0.4)'
        }}
        polygonSideColor={() => 'rgba(15, 23, 42, 0.6)'}
        polygonStrokeColor={() => 'rgba(34, 211, 238, 0.45)'}
        polygonLabel={(feature) => {
          if (countryLabelMode === 'hidden') return ''
          const name = (feature as CountryFeature).properties?.name ?? ''
          return `<div style="padding:4px 6px;font-size:${hoverLabelFontSize}px;color:#f4f1ec;background:rgba(15,23,42,0.8);border-radius:8px;">${name}</div>`
        }}
        onPolygonClick={(feature) => {
          const iso2 = (feature as CountryFeature).properties?.iso2
          if (iso2 && onCountryClick) onCountryClick(iso2)
        }}
        showPointerCursor
        pointsData={capitalPoints}
        pointLat={(d) => (d as CapitalPoint).lat}
        pointLng={(d) => (d as CapitalPoint).lng}
        pointColor={() => 'rgba(244, 241, 236, 0.85)'}
        pointRadius={0.2}
        pointsMerge
        labelsData={labelsData}
        labelLat={(d) => (d as LabelDatum).lat}
        labelLng={(d) => (d as LabelDatum).lng}
        labelText={(d) => (d as LabelDatum).text}
        labelSize={(d) => ((d as LabelDatum).kind === 'country' ? 0.35 : 0.25) * labelScale}
        labelColor={(d) => ((d as LabelDatum).kind === 'country' ? '#f4f1ec' : '#22d3ee')}
        labelDotRadius={0.15 * labelScale}
        labelAltitude={0.01}
      />
      {showControls && (
        <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-2 rounded-2xl border border-ink-800 bg-ink-950/80 p-3 text-xs text-sand-100">
          <button
            type="button"
            onClick={() => handleZoom(-0.2)}
            className="rounded-full border border-ink-700 px-3 py-2 uppercase tracking-[0.2em] hover:border-glow-500 hover:text-glow-500"
          >
            Zoom in
          </button>
          <button
            type="button"
            onClick={() => handleZoom(0.2)}
            className="rounded-full border border-ink-700 px-3 py-2 uppercase tracking-[0.2em] hover:border-glow-500 hover:text-glow-500"
          >
            Zoom out
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleRotate(-15)}
              className="flex-1 rounded-full border border-ink-700 px-3 py-2 uppercase tracking-[0.2em] hover:border-glow-500 hover:text-glow-500"
            >
              Left
            </button>
            <button
              type="button"
              onClick={() => handleRotate(15)}
              className="flex-1 rounded-full border border-ink-700 px-3 py-2 uppercase tracking-[0.2em] hover:border-glow-500 hover:text-glow-500"
            >
              Right
            </button>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-full border border-ink-700 px-3 py-2 uppercase tracking-[0.2em] hover:border-glow-500 hover:text-glow-500"
          >
            Reset
          </button>
        </div>
      )}
    </div>
  )
}

export default GlobeView
