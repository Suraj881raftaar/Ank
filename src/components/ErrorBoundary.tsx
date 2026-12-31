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
        <div className="min-h-screen bg-[#070306] text-[#F8F1EB] flex flex-col items-center justify-center p-6 text-center">
          <p className="font-editorial text-3xl mb-4">Let’s start this moment again.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 rounded-full bg-[#D96488] text-[#F8F1EB] text-sm font-medium cursor-pointer"
          >
            Refresh
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
