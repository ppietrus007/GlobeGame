import { useRef, useState } from 'react'
import type { GlobeMethods } from 'react-globe.gl'
import GlobeView from '../../components/GlobeView'
import type { DataBundle } from '../../types'
import type { AppSettings } from '../../lib/storage'

const TogglePill = ({
  active,
  label,
  onClick,
}: {
  active: boolean
  label: string
  onClick: () => void
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-full border px-3 py-2 text-xs uppercase tracking-[0.2em] transition ${
      active
        ? 'border-glow-500/70 bg-glow-500/10 text-glow-500'
        : 'border-ink-700 text-sand-200 hover:border-glow-500/50 hover:text-glow-500'
    }`}
  >
    {label}
  </button>
)

type BrowseModeProps = {
  data: DataBundle
  settings: AppSettings
  onSettingsChange: (settings: AppSettings) => void
}

const BrowseMode = ({ data, settings, onSettingsChange }: BrowseModeProps) => {
  const [selectedIso, setSelectedIso] = useState<string | null>(null)
  const globeRef = useRef<GlobeMethods | undefined>(undefined)

  const selectedCountry = selectedIso ? data.countriesByIso[selectedIso] : null

  const labelMode = settings.showCountryLabels === 'always' ? 'always' : 'hover'

  const handleZoom = (delta: number) => {
    const current = globeRef.current?.pointOfView()
    if (!current) return
    const nextAltitude = Math.min(3, Math.max(0.8, (current.altitude ?? 2) + delta))
    globeRef.current?.pointOfView({ altitude: nextAltitude }, 300)
  }

  const handleRotate = (delta: number) => {
    const current = globeRef.current?.pointOfView()
    if (!current) return
    globeRef.current?.pointOfView(
      {
        lat: current.lat ?? 0,
        lng: (current.lng ?? 0) + delta,
        altitude: current.altitude ?? 2,
      },
      300,
    )
  }

  const handleReset = () => {
    globeRef.current?.pointOfView({ lat: 20, lng: 0, altitude: 2 }, 500)
  }

  const onCountryClick = (iso2: string) => {
    setSelectedIso((prev) => (prev === iso2 ? null : iso2))
  }

  return (
    <div className="grid flex-1 gap-6 lg:grid-cols-[360px_1fr] lg:items-stretch">
      <aside className="space-y-4">
        <div className="rounded-3xl border border-ink-800 bg-ink-900/70 p-6">
          <h2 className="font-display text-3xl uppercase tracking-wide">Browse Mode</h2>
          <p className="mt-3 text-sm text-sand-200">
            Hover to see a country name or click for capital details.
          </p>
        </div>

        <div className="rounded-3xl border border-ink-800 bg-ink-900/70 p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-sand-200">View toggles</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <TogglePill
              active={settings.showCapitals}
              label={settings.showCapitals ? 'Capitals on' : 'Capitals off'}
              onClick={() =>
                onSettingsChange({
                  ...settings,
                  showCapitals: !settings.showCapitals,
                  showCapitalLabels: settings.showCapitals
                    ? false
                    : settings.showCapitalLabels,
                })
              }
            />
            <TogglePill
              active={settings.showCapitalLabels}
              label={settings.showCapitalLabels ? 'Capital labels on' : 'Capital labels off'}
              onClick={() =>
                onSettingsChange({
                  ...settings,
                  showCapitalLabels: !settings.showCapitalLabels,
                  showCapitals: settings.showCapitalLabels ? settings.showCapitals : true,
                })
              }
            />
            <TogglePill
              active={settings.showCountryLabels === 'hover'}
              label="Hover labels"
              onClick={() => onSettingsChange({ ...settings, showCountryLabels: 'hover' })}
            />
            <TogglePill
              active={settings.showCountryLabels === 'always'}
              label="Always show labels"
              onClick={() => onSettingsChange({ ...settings, showCountryLabels: 'always' })}
            />
          </div>
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-sand-200">
              <span>Label size</span>
              <span className="text-sand-100">{Math.round(settings.labelSizeScale * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.6"
              max="4"
              step="0.05"
              value={settings.labelSizeScale}
              onChange={(event) =>
                onSettingsChange({
                  ...settings,
                  labelSizeScale: Number(event.target.value),
                })
              }
              className="mt-3 w-full accent-glow-500"
            />
          </div>
        </div>

        <div className="rounded-3xl border border-ink-800 bg-ink-900/70 p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-sand-200">Globe controls</p>
          <div className="mt-4 grid gap-2">
            <button
              type="button"
              onClick={() => handleZoom(-0.2)}
              className="rounded-full border border-ink-700 px-3 py-2 text-xs uppercase tracking-[0.2em] text-sand-200 hover:border-glow-500 hover:text-glow-500"
            >
              Zoom in
            </button>
            <button
              type="button"
              onClick={() => handleZoom(0.2)}
              className="rounded-full border border-ink-700 px-3 py-2 text-xs uppercase tracking-[0.2em] text-sand-200 hover:border-glow-500 hover:text-glow-500"
            >
              Zoom out
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleRotate(-15)}
                className="flex-1 rounded-full border border-ink-700 px-3 py-2 text-xs uppercase tracking-[0.2em] text-sand-200 hover:border-glow-500 hover:text-glow-500"
              >
                Rotate left
              </button>
              <button
                type="button"
                onClick={() => handleRotate(15)}
                className="flex-1 rounded-full border border-ink-700 px-3 py-2 text-xs uppercase tracking-[0.2em] text-sand-200 hover:border-glow-500 hover:text-glow-500"
              >
                Rotate right
              </button>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-full border border-ink-700 px-3 py-2 text-xs uppercase tracking-[0.2em] text-sand-200 hover:border-glow-500 hover:text-glow-500"
            >
              Reset view
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-ink-800 bg-ink-900/70 p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-sand-200">Selected country</p>
          {selectedCountry ? (
            <div className="mt-4">
              <h3 className="text-xl font-semibold text-sand-100">{selectedCountry.name}</h3>
              <p className="mt-2 text-sm text-sand-200">
                Capital:{' '}
                <span className="text-sand-100">
                  {selectedCountry.capital?.name ?? 'Unknown'}
                </span>
              </p>
              <p className="mt-2 text-xs text-sand-200">
                Continent: {selectedCountry.continent ?? 'Unknown'}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-sand-200">
              Click a country to see its capital and region details.
            </p>
          )}
        </div>
      </aside>

      <div className="flex min-h-0 flex-col gap-4">
        <div className="min-h-0 flex-1">
          <GlobeView
            globeRef={globeRef}
            countries={data.countries}
            selectedIso={selectedIso}
            highlightIso={null}
            showCapitals={settings.showCapitals}
            showCapitalLabels={settings.showCapitalLabels}
            countryLabelMode={labelMode}
            labelSizeScale={settings.labelSizeScale}
            onCountryClick={onCountryClick}
          />
        </div>
        <div className="rounded-2xl border border-ink-800 bg-ink-900/60 p-4 text-xs text-sand-200">
          Tip: Drag to rotate, scroll to zoom, click a country to toggle selection.
        </div>
      </div>
    </div>
  )
}

export default BrowseMode
