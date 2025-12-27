export const LoadingScreen = ({ label = 'Loading data...' }: { label?: string }) => (
  <div className="min-h-screen bg-ink-950 text-sand-100 flex items-center justify-center px-6">
    <div className="max-w-md text-center">
      <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-glow-500 border-t-transparent" />
      <p className="text-sm uppercase tracking-[0.3em] text-sand-200">{label}</p>
    </div>
  </div>
)

export const ErrorScreen = ({ message }: { message: string }) => (
  <div className="min-h-screen bg-ink-950 text-sand-100 flex items-center justify-center px-6">
    <div className="max-w-lg rounded-2xl border border-ink-800 bg-ink-900/70 p-8 shadow-card">
      <h1 className="font-display text-3xl uppercase tracking-wide text-sand-100">Data Error</h1>
      <p className="mt-4 text-sm text-sand-200">{message}</p>
      <p className="mt-6 text-xs text-sand-200">
        Check the datasets under <span className="font-semibold">src/data</span> and restart the
        dev server.
      </p>
    </div>
  </div>
)
