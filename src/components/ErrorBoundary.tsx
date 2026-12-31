import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-[#090308] text-[#F7F1EA] flex flex-col items-center justify-center p-6 text-center">
          <p className="font-editorial text-3xl mb-5">Let’s begin this moment again.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-7 py-3 rounded-full bg-[#B85B75] hover:bg-[#a64e67] text-[#F7F1EA] text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DFC08B]"
          >
            Refresh
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
