import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[200px] flex-col items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/5 p-8 text-center">
          <AlertTriangle className="text-rose-400" size={32} aria-hidden="true" />
          <h3 className="mt-3 text-lg font-semibold text-white">Something went wrong</h3>
          <p className="mt-1 text-sm text-slate-400">{this.state.error?.message || 'An unexpected error occurred'}</p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="mt-4 rounded-xl bg-slate-800 px-4 py-2 text-sm text-white hover:bg-slate-700"
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
