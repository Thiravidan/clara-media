import React from 'react';

interface Props { children: React.ReactNode; }
interface State { error: Error | null; }

export default class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: Error): State { return { error }; }
  componentDidCatch(error: Error, info: React.ErrorInfo): void { console.error('Boundary:', error, info); }
  render() {
    if (this.state.error) {
      return (
        <div className="p-8">
          <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
          <pre className="text-sm text-red-500">{String(this.state.error)}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}
