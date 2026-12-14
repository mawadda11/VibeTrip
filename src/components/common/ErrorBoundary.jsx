/**
 * Shows a friendly message instead of a blank page when something breaks while rendering.
 * The most likely case: a page file could not be downloaded (no internet, or a new version
 * was deployed while the tab was open) - reloading fixes both.
 * React only supports error boundaries as class components.
 */
import { Component } from 'react';
import { RefreshCw } from 'lucide-react';
import Button from './Button';

class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('Page error:', error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="container error-page">
        <div className="empty-state" role="alert">
          <h1 className="text-headline-md">This page could not be loaded</h1>
          <p>Check your internet connection, then reload the page.</p>
          <Button onClick={() => window.location.reload()}>
            <RefreshCw size={16} aria-hidden="true" />
            Reload page
          </Button>
        </div>
      </main>
    );
  }
}

export default ErrorBoundary;
