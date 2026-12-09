import { Component } from 'react';
import ErrorState from './ErrorState';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Unexpected frontend rendering error.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '32px', maxWidth: '560px', margin: '48px auto' }}>
          <ErrorState
            title="Dashboard View Encountered an Error"
            description={this.state.message}
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => this.setState({ hasError: false, message: '' })}
              >
                Recover View
              </button>
            }
          />
        </div>
      );
    }

    return this.props.children;
  }
}
