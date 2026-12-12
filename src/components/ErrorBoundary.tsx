import React from 'react';
import { reportClientError } from '../services/errorReporting';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  resetKey?: string | number;
  onRetry?: () => void;
  title?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    void reportClientError(error, {
      source: 'ReactErrorBoundary',
      componentStack: errorInfo.componentStack || undefined
    });
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
    this.props.onRetry?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60dvh] flex items-center justify-center bg-[var(--cream)] text-[var(--text)] p-5">
          <div className="max-w-sm w-full bg-[var(--white)] border border-[var(--border)] rounded-2xl p-6 text-center shadow-md space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FDECEA] text-[#C0392B] flex items-center justify-center text-xl font-bold">
              !
            </div>
            <h2 className="font-serif-soil text-lg font-bold text-[var(--text)]">
              {this.props.title || 'Something went wrong'}
            </h2>
            <p className="text-sm text-[var(--text2)] leading-relaxed">
              An unexpected display issue occurred. Tap Retry to recover this screen, or reload the app if the issue persists.
            </p>
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={this.handleRetry}
                className="w-full min-h-[48px] py-2.5 px-4 rounded-xl bg-[#183D2A] hover:bg-[#123021] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="w-full min-h-[48px] py-2.5 px-4 rounded-xl bg-[var(--cream2)] border border-[var(--border)] text-[var(--text)] text-sm font-semibold transition-colors cursor-pointer"
              >
                Reload App
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
