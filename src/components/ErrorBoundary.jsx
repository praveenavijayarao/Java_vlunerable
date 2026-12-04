import { Component } from 'react';
import Icon from './ui/Icon';

/** Last-resort guard so a render error never leaves a blank screen. */
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Sentinel render error', error, info?.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="notfound" role="alert">
          <span className="empty__icon">
            <Icon name="alert" size={18} />
          </span>
          <h1 className="page-head__title">Something went wrong</h1>
          <p className="page-head__sub">The dashboard hit an unexpected state. Reloading restores the static snapshot.</p>
          <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
            <Icon name="refresh" size={15} />
            Reload dashboard
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
