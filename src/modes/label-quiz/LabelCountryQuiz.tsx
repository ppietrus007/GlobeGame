import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { GlobeMethods } from 'react-globe.gl'
import GlobeView from '../../components/GlobeView'
import type { DataBundle } from '../../types'
import type { AppSettings } from '../../lib/storage'
import { generateOptions, pickNextCountry } from '../../lib/quiz'
import ResultsScreen from './ResultsScreen'

const TOTAL_QUESTIONS = 10

type Phase = 'idle' | 'spinning' | 'question' | 'answered' | 'results'

type LabelCountryQuizProps = {
  data: DataBundle
  settings: AppSettings
  onExit: () => void
}

const LabelCountryQuiz = ({ data, settings, onExit }: LabelCountryQuizProps) => {
  const globeRef = useRef<GlobeMethods | undefined>(undefined)
  const [phase, setPhase] = useState<Phase>('idle')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [currentIso, setCurrentIso] = useState<string | null>(null)
  const [options, setOptions] = useState<string[]>([])
  const [selectedIso, setSelectedIso] = useState<string | null>(null)
  const [recent, setRecent] = useState<string[]>([])
  const [missed, setMissed] = useState<string[]>([])

  const enabled = settings.enabledCountries
  const currentCountry = currentIso ? data.countriesByIso[currentIso] : null

  const startQuestion = useCallback(
    (nextIndex: number, recentList: string[]) => {
      const targetIso = pickNextCountry(enabled, recentList)
      setCurrentIso(targetIso)
      setOptions(generateOptions(targetIso, enabled, data))
      setSelectedIso(null)
      setQuestionIndex(nextIndex)
      setRecent([targetIso, ...recentList].slice(0, 3))
      setPhase('spinning')
    },
    [data, enabled],
  )

  const startQuiz = () => {
    if (enabled.length < 4) return
    setScore(0)
    setMissed([])
    setRecent([])
    startQuestion(1, [])
  }

  const handleAnswer = (iso: string) => {
    if (phase !== 'question' || !currentIso) return
    setSelectedIso(iso)
    if (iso === currentIso) {
      setScore((prev) => prev + 1)
    } else {
      setMissed((prev) => [...prev, currentIso])
    }
    setPhase('answered')
  }

  const handleNext = () => {
    if (questionIndex >= TOTAL_QUESTIONS) {
      setPhase('results')
      return
    }
    startQuestion(questionIndex + 1, recent)
  }

  useEffect(() => {
    if (phase !== 'spinning' || !currentCountry) return
    const controls = globeRef.current?.controls()
    if (controls) {
      controls.autoRotate = true
      controls.autoRotateSpeed = 1.5
    }
    const spinTimer = window.setTimeout(() => {
      if (controls) controls.autoRotate = false
      globeRef.current?.pointOfView(
        {
          lat: currentCountry.centroid.lat,
          lng: currentCountry.centroid.lon,
          altitude: 1.7,
        },
        1200,
      )
    }, 1100)
    const stopTimer = window.setTimeout(() => setPhase('question'), 2400)

    return () => {
      window.clearTimeout(spinTimer)
      window.clearTimeout(stopTimer)
      if (controls) controls.autoRotate = false
    }
  }, [currentCountry, phase])

  const optionCountries = useMemo(
    () => options.map((iso) => data.countriesByIso[iso]).filter(Boolean),
    [options, data],
  )

  const missedCountries = useMemo(
    () => missed.map((iso) => data.countriesByIso[iso]).filter(Boolean),
    [missed, data],
  )

  const isQuizReady = enabled.length >= 4

  return (
    <div className="grid flex-1 gap-6 lg:grid-cols-[360px_1fr] lg:items-stretch">
      <aside className="space-y-4">
        <div className="rounded-3xl border border-ink-800 bg-ink-900/70 p-6">
          <h2 className="font-display text-3xl uppercase tracking-wide">Label Quiz</h2>
          <p className="mt-3 text-sm text-sand-200">
            Identify the highlighted country. Labels are hidden while you answer.
          </p>
        </div>

        <div className="rounded-3xl border border-ink-800 bg-ink-900/70 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-sand-200">Question</p>
              <p className="mt-2 text-2xl font-semibold text-sand-100">
                {phase === 'results' ? TOTAL_QUESTIONS : questionIndex}/{TOTAL_QUESTIONS}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-[0.2em] text-sand-200">Score</p>
              <p className="mt-2 text-2xl font-semibold text-glow-500">{score}</p>
            </div>
          </div>
        </div>

        {phase === 'results' ? (
          <ResultsScreen
            score={score}
            total={TOTAL_QUESTIONS}
            missed={missedCountries}
            onRestart={startQuiz}
            onExit={onExit}
          />
        ) : (
          <div className="rounded-3xl border border-ink-800 bg-ink-900/70 p-6">
            {phase === 'idle' && (
              <>
                <p className="text-sm text-sand-200">
                  Ready to start a 10-question sprint?
                </p>
                {!isQuizReady && (
                  <p className="mt-3 text-xs text-red-300">
                    Select at least 4 countries in the study set to play.
                  </p>
                )}
                <button
                  type="button"
                  onClick={startQuiz}
                  disabled={!isQuizReady}
                  className="mt-5 w-full rounded-full border border-glow-500 px-4 py-2 text-xs uppercase tracking-[0.2em] text-glow-500 hover:bg-glow-500/10 disabled:cursor-not-allowed disabled:border-ink-700 disabled:text-sand-200"
                >
                  Start quiz
                </button>
              </>
            )}

            {phase !== 'idle' && (
              <>
                <p className="text-xs uppercase tracking-[0.2em] text-sand-200">Choose one</p>
                {phase === 'spinning' && (
                  <p className="mt-2 text-xs text-sand-200">Locking onto the next target...</p>
                )}
                <div className="mt-4 grid gap-3">
                  {optionCountries.map((country) => {
                    const iso = country.iso2
                    const isCorrect = iso === currentIso
                    const isSelected = iso === selectedIso
                    const answered = phase === 'answered'
                    const style = answered
                      ? isCorrect
                        ? 'border-green-400/70 bg-green-500/10 text-green-200'
                        : isSelected
                          ? 'border-red-400/70 bg-red-500/10 text-red-200'
                          : 'border-ink-800 text-sand-200'
                      : 'border-ink-700 text-sand-100 hover:border-glow-500/60 hover:text-glow-500'

                    return (
                      <button
                        key={iso}
                        type="button"
                        onClick={() => handleAnswer(iso)}
                        disabled={phase !== 'question'}
                        className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${style}`}
                      >
                        {country.name}
                      </button>
                    )
                  })}
                </div>

                {phase === 'answered' && currentCountry && (
                  <div className="mt-5 rounded-2xl border border-ink-800 bg-ink-950/50 p-4 text-sm text-sand-200">
                    <p>
                      Highlighted: <span className="text-sand-100">{currentCountry.name}</span>
                    </p>
                    <p className="mt-1">
                      Capital: <span className="text-sand-100">
                        {currentCountry.capital?.name ?? 'Unknown'}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="mt-4 w-full rounded-full border border-glow-500 px-4 py-2 text-xs uppercase tracking-[0.2em] text-glow-500 hover:bg-glow-500/10"
                    >
                      {questionIndex >= TOTAL_QUESTIONS ? 'See results' : 'Next question'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </aside>

      <div className="flex min-h-0">
        <div className="min-h-0 flex-1">
          <GlobeView
            globeRef={globeRef}
            countries={data.countries}
            selectedIso={null}
            highlightIso={currentIso}
            showCapitals={false}
            showCapitalLabels={false}
            countryLabelMode="hidden"
            labelSizeScale={settings.labelSizeScale}
          />
        </div>
      </div>
    </div>
  )
}

export default LabelCountryQuiz
