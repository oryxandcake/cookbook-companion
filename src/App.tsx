import { useReducer, useCallback, useEffect } from 'react';
import type { Screen, ClaudeResponse } from './types';
import { getRecommendations } from './api';
import { CameraScreen } from './components/CameraScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { ErrorBoundary } from './components/ErrorBoundary';

interface AppState {
  screen: Screen;
  imageData: string;
  results: ClaudeResponse | null;
  error: string;
  previousRecipes: string[];
}

type Action =
  | { type: 'CAPTURE'; imageData: string }
  | { type: 'SET_SCREEN'; screen: Screen }
  | { type: 'SET_ERROR'; error: string }
  | { type: 'RESULTS_LOADED'; results: ClaudeResponse }
  | { type: 'TRY_AGAIN' }
  | { type: 'START_OVER' };

const initialState: AppState = {
  screen: 'camera',
  imageData: '',
  results: null,
  error: '',
  previousRecipes: [],
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'CAPTURE':
      return { ...state, imageData: action.imageData, screen: 'loading', error: '' };
    case 'SET_SCREEN':
      return { ...state, screen: action.screen };
    case 'SET_ERROR':
      return { ...state, error: action.error };
    case 'RESULTS_LOADED':
      return { ...state, results: action.results, screen: 'results' };
    case 'TRY_AGAIN': {
      const prevRecipes = state.results
        ? state.results.recommendations.map(r => r.recipe_name)
        : [];
      return {
        ...state,
        screen: 'loading',
        results: null,
        error: '',
        previousRecipes: [...state.previousRecipes, ...prevRecipes],
      };
    }
    case 'START_OVER':
      return { ...initialState };
    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { screen, imageData, results, error, previousRecipes } = state;

  // As soon as we have an image, fire the API call
  useEffect(() => {
    if (screen !== 'loading' || !imageData) return;

    let cancelled = false;
    const base64 = imageData.split(',')[1];

    getRecommendations(base64, 'surprise', undefined, undefined, previousRecipes)
      .then((result) => {
        if (!cancelled) dispatch({ type: 'RESULTS_LOADED', results: result });
      })
      .catch((e) => {
        if (!cancelled) {
          dispatch({ type: 'SET_ERROR', error: e instanceof Error ? e.message : 'Something went wrong' });
          dispatch({ type: 'SET_SCREEN', screen: 'camera' });
        }
      });

    return () => { cancelled = true; };
  }, [screen, imageData, previousRecipes]);

  return (
    <ErrorBoundary onReset={() => dispatch({ type: 'START_OVER' })}>
      <div className="app">
        {error && (
          <div className="error-toast" onClick={() => dispatch({ type: 'SET_ERROR', error: '' })}>
            <p>{error}</p>
            <span>Tap to dismiss</span>
          </div>
        )}

        {screen === 'camera' && (
          <CameraScreen onCapture={(data) => dispatch({ type: 'CAPTURE', imageData: data })} />
        )}

        {screen === 'loading' && <LoadingScreen />}

        {screen === 'results' && results && (
          <ResultsScreen
            preamble={results.preamble}
            recommendations={results.recommendations}
            onTryAgain={() => dispatch({ type: 'TRY_AGAIN' })}
            onStartOver={() => dispatch({ type: 'START_OVER' })}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
