export type Screen =
  | 'camera'
  | 'choice'
  | 'books'
  | 'q-meal'
  | 'q-time'
  | 'q-vibe'
  | 'q-dietary'
  | 'q-servings'
  | 'loading'
  | 'results';

export type BookConfidence =
  | 'known_well'
  | 'known_partially'
  | 'spine_readable'
  | 'unreadable';

export interface IdentifiedBook {
  title: string;
  author: string | null;
  confidence: BookConfidence;
}

export interface Recommendation {
  book_title: string;
  book_author: string;
  recipe_name: string;
  page: string;
  page_confident: boolean;
  section: string;
  why: string;
  time: string;
}

export interface ClaudeResponse {
  books_identified: IdentifiedBook[];
  books_for_recommendations: number;
  recommendations: Recommendation[];
  preamble: string;
}

export interface Preferences {
  meal?: string;
  time?: string;
  vibe?: string;
  dietary?: string[];
  servings?: string;
}

export type AppMode = 'surprise' | 'guided';
