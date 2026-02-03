import { useState } from 'react';

interface ApiKeyScreenProps {
  onSubmit: (key: string) => void;
}

export function ApiKeyScreen({ onSubmit }: ApiKeyScreenProps) {
  const [key, setKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (key.trim()) {
      onSubmit(key.trim());
    }
  };

  return (
    <div className="screen apikey-screen">
      <div className="apikey-content">
        <h1>Cookbook Companion</h1>
        <p>
          Snap your cookbook shelf, get recipe recommendations. You'll need a
          Claude API key to power the AI.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="sk-ant-..."
            className="input-apikey"
            autoComplete="off"
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!key.trim()}
          >
            Get Started
          </button>
        </form>

        <p className="apikey-note">
          Your key stays in your browser and is only sent to the Anthropic API.
        </p>
      </div>
    </div>
  );
}
