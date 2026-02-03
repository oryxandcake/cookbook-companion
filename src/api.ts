import type { ClaudeResponse, Preferences } from './types';

const API_URL = '/api/recommend';

export async function getRecommendations(
  imageBase64: string,
  mode: 'surprise' | 'guided',
  preferences?: Preferences,
  knownBooks?: string[],
  previousRecipes?: string[]
): Promise<ClaudeResponse> {
  const body: Record<string, unknown> = {
    mode,
    imageBase64,
  };

  if (mode === 'guided' && preferences) {
    body.preferences = preferences;
  }

  if (knownBooks && knownBooks.length > 0) {
    body.knownBooks = knownBooks;
  }

  if (previousRecipes && previousRecipes.length > 0) {
    body.previousRecipes = previousRecipes;
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `Error (${response.status})`);
  }

  return response.json() as Promise<ClaudeResponse>;
}
