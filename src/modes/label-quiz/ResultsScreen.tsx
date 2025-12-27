import type { Country } from '../../types'

type ResultsScreenProps = {
  score: number
  total: number
  missed: Country[]
  onRestart: () => void
  onExit: () => void
}

const ResultsScreen = ({ score, total, missed, onRestart, onExit }: ResultsScreenProps) => (
  <div className="rounded-3xl border border-ink-800 bg-ink-900/70 p-6">
    <h2 className="font-display text-3xl uppercase tracking-wide">Session complete</h2>
    <p className="mt-3 text-sm text-sand-200">Final score</p>
    <p className="mt-2 text-4xl font-semibold text-glow-500">
      {score} / {total}
    </p>

    <div className="mt-6">
      <p className="text-xs uppercase tracking-[0.2em] text-sand-200">Missed countries</p>
      {missed.length ? (
        <ul className="mt-3 space-y-2 text-sm text-sand-100">
          {missed.map((country) => (
            <li key={country.iso2} className="rounded-xl border border-ink-800 bg-ink-950/60 p-3">
              <div className="font-semibold">{country.name}</div>
              <div className="text-xs text-sand-200">
                Capital: {country.capital?.name ?? 'Unknown'}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-sand-200">Perfect score. Nice work.</p>
      )}
    </div>

    <div className="mt-6 flex flex-wrap gap-3">
      <button
        type="button"
        onClick={onRestart}
        className="rounded-full border border-glow-500 px-4 py-2 text-xs uppercase tracking-[0.2em] text-glow-500 hover:bg-glow-500/10"
      >
        Play again
      </button>
      <button
        type="button"
        onClick={onExit}
        className="rounded-full border border-ink-700 px-4 py-2 text-xs uppercase tracking-[0.2em] text-sand-200 hover:border-glow-500 hover:text-glow-500"
      >
        Back to modes
      </button>
    </div>
  </div>
)

export default ResultsScreen
