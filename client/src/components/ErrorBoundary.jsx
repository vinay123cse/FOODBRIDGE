import { Component } from 'react';
import { Button } from './ui';

export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error(error, info); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <p className="font-mono text-sm text-muted">500</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Something broke on our side.</h1>
          <p className="mt-2 text-muted">Try reloading. If it keeps happening, let us know.</p>
          <Button className="mt-6" onClick={() => window.location.assign('/')}>Back to home</Button>
        </div>
      </div>
    );
  }
}
