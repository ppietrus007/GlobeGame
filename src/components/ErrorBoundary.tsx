import { Component } from 'react'

type ErrorBoundaryProps = {
  children: React.ReactNode
}

type ErrorBoundaryState = {
  hasError: boolean
  message: string
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-ink-950 text-sand-100 flex items-center justify-center px-6">
          <div className="max-w-lg rounded-2xl border border-ink-800 bg-ink-900/70 p-8 shadow-card">
            <h1 className="font-display text-3xl uppercase tracking-wide text-sand-100">
              Something went wrong
            </h1>
            <p className="mt-4 text-sm text-sand-200">{this.state.message}</p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
