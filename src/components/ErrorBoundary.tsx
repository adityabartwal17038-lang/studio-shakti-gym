import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string; path?: string };
        if (parsed.error) {
          friendly = `${parsed.error} (${parsed.operationType || 'operation'} on ${parsed.path || 'record'})`;
        }
      } catch {
        // non-JSON error message
      }

      return (
        <div className="min-h-screen bg-[#F5F1E8] text-[#28352B] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#DAD7CD] rounded-2xl p-8 shadow-sm">
            <p className="text-xs tracking-[0.2em] uppercase text-[#344E41] font-medium mb-3">
              STUDIO SHAKTI
            </p>
            <h1 className="font-display text-3xl text-[#28352B] mb-3">
              Something interrupted your session
            </h1>
            <p className="text-sm text-[#28352B]/75 leading-relaxed mb-6 break-words">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-full bg-[#344E41] text-[#F5F1E8] text-sm font-medium hover:bg-[#28352B] transition-colors cursor-pointer"
            >
              Reload Studio Shakti
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
