import { useMemo, useState } from 'react'
import type { Country } from '../types'
import type { AppSettings } from '../lib/storage'

type SettingsPanelProps = {
  open: boolean
  onClose: () => void
  countries: Country[]
  continents: string[]
  settings: AppSettings
  onUpdate: (settings: AppSettings) => void
}

const SettingsPanel = ({
  open,
  onClose,
  countries,
  continents,
  settings,
  onUpdate,
}: SettingsPanelProps) => {
  const [search, setSearch] = useState('')

  const countriesByContinent = useMemo(() => {
    if (settings.continent === 'World') return countries
    return countries.filter((country) => country.continent === settings.continent)
  }, [countries, settings.continent])

  const filteredCountries = useMemo(() => {
    if (!search.trim()) return countriesByContinent
    return countriesByContinent.filter((country) =>
      country.name.toLowerCase().includes(search.toLowerCase()),
    )
  }, [countriesByContinent, search])

  const enabledSet = useMemo(() => new Set(settings.enabledCountries), [settings.enabledCountries])

  const toggleCountry = (iso2: string) => {
    const next = new Set(enabledSet)
    if (next.has(iso2)) {
      next.delete(iso2)
    } else {
      next.add(iso2)
    }
    onUpdate({ ...settings, enabledCountries: Array.from(next) })
  }

  const setAll = () =>
    onUpdate({
      ...settings,
      enabledCountries: countriesByContinent.map((country) => country.iso2),
    })

  const setNone = () => onUpdate({ ...settings, enabledCountries: [] })

  const handleContinentChange = (value: string) => {
    const nextCountries =
      value === 'World'
        ? countries.map((country) => country.iso2)
        : countries.filter((country) => country.continent === value).map((country) => country.iso2)

    onUpdate({
      ...settings,
      continent: value,
      enabledCountries: nextCountries,
    })
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink-950/80 px-6 py-10 backdrop-blur">
      <div className="w-full max-w-3xl rounded-3xl border border-ink-700 bg-ink-900/90 p-6 shadow-card">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display text-3xl uppercase tracking-wide">Study Set</h2>
            <p className="mt-2 text-sm text-sand-200">
              Pick a continent and fine-tune which countries appear in the quiz.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-ink-700 px-4 py-2 text-xs uppercase tracking-[0.2em] text-sand-200 hover:border-glow-500 hover:text-glow-500"
          >
            Close
          </button>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[220px_1fr]">
          <div className="space-y-4">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-sand-200">Continent</label>
              <select
                value={settings.continent}
                onChange={(event) => handleContinentChange(event.target.value)}
                className="mt-2 w-full rounded-xl border border-ink-700 bg-ink-950/60 px-3 py-2 text-sm text-sand-100"
              >
                <option value="World">World</option>
                {continents.map((continent) => (
                  <option key={continent} value={continent}>
                    {continent}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-2xl border border-ink-800 bg-ink-950/60 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-sand-200">Selection</p>
              <div className="mt-3 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={setAll}
                  className="rounded-full border border-ink-700 px-3 py-2 text-xs uppercase tracking-[0.2em] text-sand-200 hover:border-glow-500 hover:text-glow-500"
                >
                  Select all
                </button>
                <button
                  type="button"
                  onClick={setNone}
                  className="rounded-full border border-ink-700 px-3 py-2 text-xs uppercase tracking-[0.2em] text-sand-200 hover:border-glow-500 hover:text-glow-500"
                >
                  Select none
                </button>
              </div>
              <p className="mt-4 text-xs text-sand-200">
                {settings.enabledCountries.length} countries enabled
              </p>
              {settings.enabledCountries.length === 0 && (
                <p className="mt-2 text-xs text-red-300">
                  At least one country is required to start the quiz.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-ink-800 bg-ink-950/60 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="text-xs uppercase tracking-[0.2em] text-sand-200">
                Countries ({filteredCountries.length})
              </label>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search countries"
                className="w-full rounded-full border border-ink-700 bg-ink-900/70 px-4 py-2 text-sm text-sand-100 sm:max-w-xs"
              />
            </div>

            <div className="mt-4 max-h-[360px] overflow-y-auto pr-2">
              <div className="grid gap-2 sm:grid-cols-2">
                {filteredCountries.map((country) => {
                  const checked = enabledSet.has(country.iso2)
                  return (
                    <label
                      key={country.iso2}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${
                        checked
                          ? 'border-glow-500/60 bg-ink-900/80 text-sand-100'
                          : 'border-ink-800 bg-ink-950/50 text-sand-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCountry(country.iso2)}
                        className="h-4 w-4 accent-glow-500"
                      />
                      <span>{country.name}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsPanel
