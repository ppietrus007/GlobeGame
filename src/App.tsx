import { useEffect, useMemo, useState } from 'react'
import ModeSelector from './components/ModeSelector'
import SettingsPanel from './components/SettingsPanel'
import { ErrorScreen, LoadingScreen } from './components/StatusScreens'
import BrowseMode from './modes/browse/BrowseMode'
import LabelCountryQuiz from './modes/label-quiz/LabelCountryQuiz'
import type { Mode } from './types'
import { useDataRegistry } from './lib/useDataRegistry'
import { loadSettings, saveSettings, type AppSettings } from './lib/storage'

const App = () => {
  const { data, error, loading } = useDataRegistry()
  const [mode, setMode] = useState<Mode>('home')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settings, setSettings] = useState<AppSettings | null>(() => {
    if (!data) return null
    const isoList = data.countries.map((country) => country.iso2)
    return loadSettings(isoList, data.continents)
  })

  useEffect(() => {
    if (!settings) return
    saveSettings(settings)
  }, [settings])

  const stageLabel = useMemo(() => {
    switch (mode) {
      case 'browse':
        return 'Browse'
      case 'label-quiz':
        return 'Label Quiz'
      case 'find':
        return 'Find a Country'
      default:
        return 'Mode Select'
    }
  }, [mode])

  if (error) {
    return <ErrorScreen message={error} />
  }
  if (loading || !data || !settings) {
    return <LoadingScreen label="Loading world data" />
  }

  return (
    <div className="relative flex min-h-screen flex-col gap-10 overflow-hidden px-6 pb-16 pt-10">
      <div className="pointer-events-none absolute -left-24 top-[-120px] h-72 w-72 rounded-full bg-glow-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-[-80px] right-[-120px] h-80 w-80 rounded-full bg-glow-600/20 blur-[140px]" />

      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-sand-200">Globe Game</p>
          <h1 className="font-display text-4xl uppercase tracking-wide text-sand-100">
            {stageLabel}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {mode !== 'home' && (
            <button
              type="button"
              onClick={() => setMode('home')}
              className="rounded-full border border-ink-700 px-4 py-2 text-xs uppercase tracking-[0.2em] text-sand-200 hover:border-glow-500 hover:text-glow-500"
            >
              Back to modes
            </button>
          )}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="rounded-full border border-glow-500 px-4 py-2 text-xs uppercase tracking-[0.2em] text-glow-500 hover:bg-glow-500/10"
          >
            Study set
          </button>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 flex-col">
        {mode === 'home' && (
          <div className="space-y-8">
            <div className="max-w-xl text-sm text-sand-200">
              Spin the globe, explore the world, and drill your memory with fast-paced quizzes.
              Start with browse mode or jump into a 10-question label challenge.
            </div>
            <ModeSelector onSelect={setMode} />
          </div>
        )}

        {mode === 'browse' && (
          <BrowseMode data={data} settings={settings} onSettingsChange={setSettings} />
        )}

        {mode === 'label-quiz' && (
          <LabelCountryQuiz data={data} settings={settings} onExit={() => setMode('home')} />
        )}

        {mode === 'find' && (
          <div className="rounded-3xl border border-ink-800 bg-ink-900/70 p-6 text-sand-200">
            Find a Country mode unlocks in Stage 2.
          </div>
        )}
      </main>

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        countries={data.countries}
        continents={data.continents}
        settings={settings}
        onUpdate={setSettings}
      />
    </div>
  )
}

export default App
