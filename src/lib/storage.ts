export type AppSettings = {
  continent: string
  enabledCountries: string[]
  showCapitals: boolean
  showCapitalLabels: boolean
  showCountryLabels: 'hover' | 'always'
  labelSizeScale: number
}

const STORAGE_KEY = 'globe-game-settings-v1'
const DEFAULT_LABEL_SIZE_SCALE = 2

export const createDefaultSettings = (countryIsoList: string[]): AppSettings => ({
  continent: 'World',
  enabledCountries: countryIsoList,
  showCapitals: true,
  showCapitalLabels: false,
  showCountryLabels: 'hover',
  labelSizeScale: DEFAULT_LABEL_SIZE_SCALE,
})

export const loadSettings = (
  countryIsoList: string[],
  continents: string[],
): AppSettings => {
  if (typeof window === 'undefined') {
    return createDefaultSettings(countryIsoList)
  }

  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return createDefaultSettings(countryIsoList)

  try {
    const parsed = JSON.parse(raw) as Partial<AppSettings>
    const defaultSettings = createDefaultSettings(countryIsoList)
    const continent =
      parsed.continent && (parsed.continent === 'World' || continents.includes(parsed.continent))
        ? parsed.continent
        : defaultSettings.continent
    const enabledCountries = Array.isArray(parsed.enabledCountries)
      ? parsed.enabledCountries.filter((iso) => countryIsoList.includes(iso))
      : defaultSettings.enabledCountries
    const labelSizeScale =
      typeof parsed.labelSizeScale === 'number' && Number.isFinite(parsed.labelSizeScale)
        ? Math.min(4, Math.max(0.6, parsed.labelSizeScale))
        : defaultSettings.labelSizeScale

    return {
      ...defaultSettings,
      ...parsed,
      continent,
      enabledCountries: enabledCountries.length ? enabledCountries : defaultSettings.enabledCountries,
      showCapitals: typeof parsed.showCapitals === 'boolean' ? parsed.showCapitals : true,
      showCapitalLabels:
        typeof parsed.showCapitalLabels === 'boolean' ? parsed.showCapitalLabels : false,
      showCountryLabels:
        parsed.showCountryLabels === 'always' || parsed.showCountryLabels === 'hover'
          ? parsed.showCountryLabels
          : 'hover',
      labelSizeScale,
    }
  } catch {
    return createDefaultSettings(countryIsoList)
  }
}

export const saveSettings = (settings: AppSettings) => {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
}
