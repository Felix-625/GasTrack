import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button, Card } from '@/components/ui';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[GasTrack ErrorBoundary caught error]:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-bone flex items-center justify-center p-4">
          <Card className="max-w-md w-full p-6 text-center space-y-4 border-rust/30 shadow-lg">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rust/15 text-rust">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>

            <div>
              <h1 className="font-heading text-2xl font-bold text-onyx">
                Something went wrong
              </h1>
              <p className="mt-1 text-xs text-onyx-600">
                An unexpected application error occurred. You can reload the page or return to the main dashboard.
              </p>
            </div>

            {this.state.error?.message && (
              <div className="rounded bg-onyx/5 p-2.5 text-left text-[11px] font-mono text-rust max-h-24 overflow-y-auto">
                {this.state.error.message}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={this.handleReload}
                className="w-full sm:w-auto flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reload Page</span>
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={this.handleGoHome}
                className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-onyx text-bone"
              >
                <Home className="h-3.5 w-3.5" />
                <span>Back to Home</span>
              </Button>
            </div>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
