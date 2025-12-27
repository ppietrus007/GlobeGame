import type { Mode } from '../types'

type ModeSelectorProps = {
  onSelect: (mode: Mode) => void
}

const ModeCard = ({
  title,
  description,
  onClick,
  disabled,
}: {
  title: string
  description: string
  onClick: () => void
  disabled?: boolean
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`group flex h-full flex-col justify-between rounded-3xl border px-6 py-7 text-left transition
      ${
        disabled
          ? 'border-ink-800 bg-ink-900/40 text-sand-200/50'
          : 'border-ink-700 bg-ink-900/70 text-sand-100 hover:-translate-y-1 hover:border-glow-500/60 hover:shadow-card'
      }`}
  >
    <div>
      <h3 className="font-display text-3xl uppercase tracking-wide">{title}</h3>
      <p className="mt-3 text-sm text-sand-200">{description}</p>
    </div>
    <span className="mt-6 text-xs uppercase tracking-[0.2em] text-glow-500">
      {disabled ? 'Coming soon' : 'Start'}
    </span>
  </button>
)

const ModeSelector = ({ onSelect }: ModeSelectorProps) => (
  <div className="grid gap-6 lg:grid-cols-3">
    <ModeCard
      title="Browse"
      description="Explore the globe with labels, capitals, and quick facts at a glance."
      onClick={() => onSelect('browse')}
    />
    <ModeCard
      title="Label Quiz"
      description="Spot the highlighted country and pick the correct name from four options."
      onClick={() => onSelect('label-quiz')}
    />
    <ModeCard
      title="Find a Country"
      description="Click the country you are asked for on the globe. (Stage 2)"
      onClick={() => onSelect('find')}
      disabled
    />
  </div>
)

export default ModeSelector
