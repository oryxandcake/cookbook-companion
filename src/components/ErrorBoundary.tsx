import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onReset: () => void;
}

interface State {
  hasError: boolean;
  error: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error: error.message };
  }

  componentDidCatch(error: Error) {
    console.error('App crashed:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="screen" style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px',
          textAlign: 'center',
          background: '#fefcf9',
        }}>
          <h2 style={{ marginBottom: '12px', color: '#6b431e' }}>Something went wrong</h2>
          <p style={{ marginBottom: '8px', color: '#6b5545', fontSize: '0.9rem' }}>{this.state.error}</p>
          <button
            className="btn btn-primary"
            onClick={() => {
              this.setState({ hasError: false, error: '' });
              this.props.onReset();
            }}
          >
            Start Over
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
